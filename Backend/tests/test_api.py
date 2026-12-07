import unittest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.seed import garantir_dados_iniciais

IMG = "data:image/png;base64,iVBORw0KGgo="


class TestDoacoesAPI(unittest.TestCase):
    def setUp(self):
        # shortcut: usa SQLite em memoria para nao alterar o PostgreSQL real; trocar se usar tipos exclusivos do Postgres
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)

        def override_get_db():
            db = self.TestingSession()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db
        self.client = TestClient(app)

    def tearDown(self):
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()

    def autenticar(self, nome="Ana", email="ana@vizinhos.com", senha="123456", regiao="Santo André"):
        res = self.client.post(
            "/auth/cadastro",
            json={"nome": nome, "email": email, "senha": senha, "regiao": regiao},
        )
        self.assertEqual(res.status_code, 201)
        dados = res.json()
        return {"Authorization": f"Bearer {dados['token']}"}, dados["usuario"]

    def test_home(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("mensagem", res.json())

    def test_cadastro_e_login(self):
        res_cad = self.client.post(
            "/auth/cadastro",
            json={"nome": "Carlos", "email": "carlos@teste.com", "senha": "123456", "regiao": "Mauá"},
        )
        self.assertEqual(res_cad.status_code, 201)
        self.assertEqual(res_cad.json()["usuario"]["regiao"], "Mauá")

        # Região fora do ABC paulista deve ser rejeitada (422)
        fora_abc = self.client.post(
            "/auth/cadastro",
            json={"nome": "Paulo", "email": "paulo@teste.com", "senha": "123456", "regiao": "Campinas"},
        )
        self.assertEqual(fora_abc.status_code, 422)

        # E-mail duplicado deve retornar 409
        duplicado = self.client.post(
            "/auth/cadastro",
            json={"nome": "Outro", "email": "carlos@teste.com", "senha": "123456", "regiao": "Mauá"},
        )
        self.assertEqual(duplicado.status_code, 409)

        # Login com senha certa e errada
        res_login = self.client.post("/auth/login", json={"email": "carlos@teste.com", "senha": "123456"})
        self.assertEqual(res_login.status_code, 200)
        self.assertIn("token", res_login.json())

        res_errado = self.client.post("/auth/login", json={"email": "carlos@teste.com", "senha": "000000"})
        self.assertEqual(res_errado.status_code, 401)

    def test_visitante_pode_ver_mas_nao_interagir(self):
        res_get = self.client.get("/doacoes")
        self.assertEqual(res_get.status_code, 200)
        self.assertEqual(res_get.json(), [])

        payload = {"titulo": "Bicicleta", "descricao": "Aro 16 boa", "categoria": "Esportes", "imagem": IMG}
        self.assertEqual(self.client.post("/doacoes", json=payload).status_code, 401)
        self.assertEqual(self.client.delete("/doacoes/1").status_code, 401)

    def test_criar_e_listar_doacao(self):
        headers, usuario = self.autenticar()
        payload = {
            "titulo": "Bicicleta infantil",
            "descricao": "Aro 16 em bom estado",
            "categoria": "Esportes",
            "regiao": "Santo André",
            "imagem": IMG,
        }
        res_post = self.client.post("/doacoes", json=payload, headers=headers)
        self.assertEqual(res_post.status_code, 201)
        criada = res_post.json()
        self.assertEqual(criada["id"], 1)
        self.assertEqual(criada["usuario_id"], usuario["id"])
        self.assertEqual(criada["autor_nome"], "Ana")

        # Visitante sem header ainda consegue listar
        res_get = self.client.get("/doacoes")
        self.assertEqual(res_get.status_code, 200)
        self.assertEqual(res_get.json(), [criada])

    def test_criar_sem_regiao_opcional(self):
        headers, _ = self.autenticar()
        payload = {
            "titulo": "Livros didaticos",
            "descricao": "Colecao completa de matematica",
            "categoria": "Livros",
            "imagem": IMG,
        }
        res = self.client.post("/doacoes", json=payload, headers=headers)
        self.assertEqual(res.status_code, 201)
        self.assertIsNone(res.json()["regiao"])

    def test_imagem_e_obrigatoria_e_deve_ser_imagem(self):
        headers, _ = self.autenticar()
        base = {"titulo": "Sofa", "descricao": "Sofa de 3 lugares", "categoria": "Móveis"}

        sem_imagem = self.client.post("/doacoes", json=base, headers=headers)
        self.assertEqual(sem_imagem.status_code, 422)

        nao_imagem = self.client.post(
            "/doacoes",
            json={**base, "imagem": "data:text/html;base64,AAAA"},
            headers=headers,
        )
        self.assertEqual(nao_imagem.status_code, 422)

    def test_validacao_rejeita_campos_curtos(self):
        headers, _ = self.autenticar()
        res = self.client.post(
            "/doacoes",
            json={"titulo": "Oi", "descricao": "abc", "categoria": "x", "imagem": IMG},
            headers=headers,
        )
        self.assertEqual(res.status_code, 422)

    def test_excluir_doacao_apenas_pelo_dono(self):
        headers_ana, _ = self.autenticar("Ana", "ana@vizinhos.com")
        headers_beto, _ = self.autenticar("Beto", "beto@vizinhos.com")

        payload = {"titulo": "Cadeira", "descricao": "Madeira boa", "categoria": "Móveis", "imagem": IMG}
        criada = self.client.post("/doacoes", json=payload, headers=headers_ana).json()

        # Outro usuário não pode excluir (403)
        res_proibido = self.client.delete(f"/doacoes/{criada['id']}", headers=headers_beto)
        self.assertEqual(res_proibido.status_code, 403)

        # A dona consegue excluir (204)
        res = self.client.delete(f"/doacoes/{criada['id']}", headers=headers_ana)
        self.assertEqual(res.status_code, 204)
        self.assertEqual(self.client.get("/doacoes").json(), [])

    def test_excluir_inexistente_retorna_404(self):
        headers, _ = self.autenticar()
        res = self.client.delete("/doacoes/999", headers=headers)
        self.assertEqual(res.status_code, 404)

    def test_filtrar_por_categoria_e_regiao(self):
        headers, _ = self.autenticar()
        base = {"descricao": "Em bom estado", "imagem": IMG}
        self.client.post(
            "/doacoes",
            json={**base, "titulo": "Bike", "categoria": "Esportes", "regiao": "Santo André"},
            headers=headers,
        )
        self.client.post(
            "/doacoes",
            json={**base, "titulo": "Mesa", "categoria": "Móveis", "regiao": "Diadema"},
            headers=headers,
        )

        # Região fora do ABC na doação deve ser rejeitada (422)
        invalida = self.client.post(
            "/doacoes",
            json={**base, "titulo": "Cadeira", "categoria": "Móveis", "regiao": "Osasco"},
            headers=headers,
        )
        self.assertEqual(invalida.status_code, 422)

        # Categoria fora da lista permitida deve ser rejeitada (422)
        cat_invalida = self.client.post(
            "/doacoes",
            json={**base, "titulo": "Cadeira", "categoria": "Categoria Inventada", "regiao": "Santo André"},
            headers=headers,
        )
        self.assertEqual(cat_invalida.status_code, 422)

        por_categoria = self.client.get("/doacoes", params={"categoria": "esport"}).json()
        self.assertEqual([d["titulo"] for d in por_categoria], ["Bike"])

        por_regiao = self.client.get("/doacoes", params={"regiao": "diadema"}).json()
        self.assertEqual([d["titulo"] for d in por_regiao], ["Mesa"])

        sem_filtro = self.client.get("/doacoes").json()
        self.assertEqual(len(sem_filtro), 2)

    def test_conversa_entre_usuarios_bloqueada_para_visitante(self):
        headers_ana, _ = self.autenticar("Ana", "ana@vizinhos.com")
        headers_beto, _ = self.autenticar("Beto", "beto@vizinhos.com")

        payload = {"titulo": "Violao", "descricao": "Violao acustico", "categoria": "Outros", "imagem": IMG}
        doacao = self.client.post("/doacoes", json=payload, headers=headers_ana).json()
        url = f"/doacoes/{doacao['id']}/mensagens"

        # Visitante sem login recebe 401 tanto para ler quanto para enviar
        self.assertEqual(self.client.get(url).status_code, 401)
        self.assertEqual(self.client.post(url, json={"texto": "Oi!"}).status_code, 401)

        # Beto envia pergunta e Ana responde
        r1 = self.client.post(url, json={"texto": "Ainda esta disponivel?"}, headers=headers_beto)
        self.assertEqual(r1.status_code, 201)
        self.assertEqual(r1.json()["autor_nome"], "Beto")

        r2 = self.client.post(url, json={"texto": "Sim, pode buscar hoje!"}, headers=headers_ana)
        self.assertEqual(r2.status_code, 201)
        self.assertEqual(r2.json()["autor_nome"], "Ana")

        lista = self.client.get(url, headers=headers_beto).json()
        self.assertEqual([m["texto"] for m in lista], ["Ainda esta disponivel?", "Sim, pode buscar hoje!"])

    def test_conversa_em_tempo_real_via_websocket(self):
        headers_ana, _ = self.autenticar("Ana", "ana@vizinhos.com")
        headers_beto, _ = self.autenticar("Beto", "beto@vizinhos.com")
        token_beto = headers_beto["Authorization"].split(" ", 1)[1]

        payload = {"titulo": "Livro", "descricao": "Livro de Python", "categoria": "Livros", "imagem": IMG}
        doacao = self.client.post("/doacoes", json=payload, headers=headers_ana).json()

        # Sem token válido o WebSocket fecha imediatamente
        with self.assertRaises(Exception):
            with self.client.websocket_connect(f"/ws/doacoes/{doacao['id']}/mensagens?token=invalido"):
                pass

        # Beto conectado no WebSocket recebe em tempo real o que Ana envia
        with self.client.websocket_connect(f"/ws/doacoes/{doacao['id']}/mensagens?token={token_beto}") as ws:
            res = self.client.post(
                f"/doacoes/{doacao['id']}/mensagens",
                json={"texto": "Pode retirar amanha!"},
                headers=headers_ana,
            )
            self.assertEqual(res.status_code, 201)
            recebida = ws.receive_json()
            self.assertEqual(recebida["texto"], "Pode retirar amanha!")
            self.assertEqual(recebida["autor_nome"], "Ana")

    def test_seed_cria_itens_iniciais_uma_unica_vez(self):
        with self.TestingSession() as db:
            garantir_dados_iniciais(db)
            garantir_dados_iniciais(db)

        itens = self.client.get("/doacoes").json()
        self.assertEqual(len(itens), 3)
        self.assertTrue(all(item["imagem"].startswith("data:image/png;base64,") for item in itens))

    def test_perfil_publico_e_filtro_por_usuario(self):
        headers_ana, ana = self.autenticar("Ana", "ana@vizinhos.com", regiao="Santo André")
        headers_beto, beto = self.autenticar("Beto", "beto@vizinhos.com", regiao="Diadema")

        base = {"descricao": "Em bom estado", "imagem": IMG}
        self.client.post("/doacoes", json={**base, "titulo": "Bike da Ana", "categoria": "Esportes"}, headers=headers_ana)
        self.client.post("/doacoes", json={**base, "titulo": "Mesa do Beto", "categoria": "Móveis"}, headers=headers_beto)

        # Visitante acessa perfil público de Ana sem expor e-mail
        res = self.client.get(f"/usuarios/{ana['id']}")
        self.assertEqual(res.status_code, 200)
        perfil = res.json()
        self.assertEqual(perfil, {"id": ana["id"], "nome": "Ana", "regiao": "Santo André", "total_doacoes": 1})
        self.assertNotIn("email", perfil)

        # Usuário inexistente retorna 404
        self.assertEqual(self.client.get("/usuarios/999").status_code, 404)

        # Filtro usuario_id traz apenas as doações daquele usuário
        itens_beto = self.client.get("/doacoes", params={"usuario_id": beto["id"]}).json()
        self.assertEqual([d["titulo"] for d in itens_beto], ["Mesa do Beto"])

    def test_denunciar_perfil_e_mensagem(self):
        headers_ana, ana = self.autenticar("Ana", "ana@vizinhos.com")
        headers_beto, beto = self.autenticar("Beto", "beto@vizinhos.com")

        payload = {"titulo": "Mesa", "descricao": "Mesa de jantar", "categoria": "Móveis", "imagem": IMG}
        doacao = self.client.post("/doacoes", json=payload, headers=headers_ana).json()
        msg = self.client.post(
            f"/doacoes/{doacao['id']}/mensagens", json={"texto": "Compro por R$ 50"}, headers=headers_beto
        ).json()

        denuncia = {"motivo": "spam", "detalhes": "Fica pedindo dinheiro"}

        # Visitante não pode denunciar
        self.assertEqual(self.client.post(f"/usuarios/{beto['id']}/denuncias", json=denuncia).status_code, 401)
        self.assertEqual(self.client.post(f"/mensagens/{msg['id']}/denuncias", json=denuncia).status_code, 401)

        # Ana denuncia o perfil e a mensagem de Beto
        r_perfil = self.client.post(f"/usuarios/{beto['id']}/denuncias", json=denuncia, headers=headers_ana)
        self.assertEqual(r_perfil.status_code, 201)
        self.assertEqual(r_perfil.json()["tipo"], "perfil")

        r_msg = self.client.post(f"/mensagens/{msg['id']}/denuncias", json=denuncia, headers=headers_ana)
        self.assertEqual(r_msg.status_code, 201)
        self.assertEqual(r_msg.json()["tipo"], "mensagem")

        # Denúncia repetida retorna 409
        repetida = self.client.post(f"/usuarios/{beto['id']}/denuncias", json=denuncia, headers=headers_ana)
        self.assertEqual(repetida.status_code, 409)

        # Não pode denunciar a si mesmo nem a própria mensagem
        self.assertEqual(
            self.client.post(f"/usuarios/{ana['id']}/denuncias", json=denuncia, headers=headers_ana).status_code, 400
        )
        self.assertEqual(
            self.client.post(f"/mensagens/{msg['id']}/denuncias", json=denuncia, headers=headers_beto).status_code, 400
        )

        # Alvos inexistentes e motivo inválido
        self.assertEqual(self.client.post("/usuarios/999/denuncias", json=denuncia, headers=headers_ana).status_code, 404)
        self.assertEqual(self.client.post("/mensagens/999/denuncias", json=denuncia, headers=headers_ana).status_code, 404)
        invalido = self.client.post(f"/usuarios/{beto['id']}/denuncias", json={"motivo": "xyz"}, headers=headers_ana)
        self.assertEqual(invalido.status_code, 422)

    def test_cors_preflight_frontend(self):
        res = self.client.options(
            "/doacoes",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.headers.get("access-control-allow-origin"), "http://localhost:5173")


if __name__ == "__main__":
    unittest.main()
