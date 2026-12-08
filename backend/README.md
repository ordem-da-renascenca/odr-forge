# Backend — ODR Forge

API em Python com FastAPI.

## Estrutura

```
backend/
├── app/
│   ├── main.py          # cria a API e liga as rotas
│   ├── rules.py         # regras do livro: tabela de dados, defesas e DTs
│   ├── core/config.py   # configurações lidas do .env
│   ├── core/database.py # cria o banco SQLite e as tabelas
│   ├── core/security.py # hash das senhas, token do login e limite de tentativas
│   ├── routers/         # rotas (endereços da API)
│   ├── schemas/         # formato dos dados da ficha (o que entra e o que sai)
│   └── services/        # salva e busca os personagens no banco
└── tests/               # testes automáticos
```

> A pasta `js/` é o script da página da ficha (`frontend/html/ficha.html`), não faz parte da API.

## Como rodar (PowerShell)

Dentro da pasta `backend`:

```powershell
# Primeira vez: cria o ambiente e instala as dependências
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env

# Sobe a API em http://127.0.0.1:8000 (Ctrl+C para parar)
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload

# Roda os testes
.\.venv\Scripts\python.exe -m pytest -v
```

Com a API no ar, a documentação interativa fica em http://127.0.0.1:8000/docs.

## Rotas

| Método | Endereço           | O que faz                          | Precisa de login |
| :----- | :----------------- | :--------------------------------- | :--------------: |
| GET    | `/health`          | confere se a API está no ar        |        não       |
| POST   | `/auth/register`   | cria a conta e já entra            |        não       |
| POST   | `/auth/login`      | entra na conta                     |        não       |
| POST   | `/auth/logout`     | sai da conta                       |        não       |
| GET    | `/auth/me`         | diz quem está logado               |        sim       |
| GET    | `/characters`      | lista as fichas do jogador logado  |        sim       |
| POST   | `/characters`      | cria uma ficha                     |        sim       |
| GET    | `/characters/{id}` | abre a ficha                       |        sim       |
| PUT    | `/characters/{id}` | salva a ficha                      |        sim       |
| DELETE | `/characters/{id}` | apaga a ficha                      |        sim       |

## Login

Só usuário e senha. Cadastro e login recebem o mesmo corpo:

```json
{ "username": "suzy", "password": "minha-senha" }
```

- Usuário: de 3 a 32 caracteres (letras, números, `_`, `.` e `-`). Maiúscula e minúscula contam como a mesma conta.
- Senha: de 8 a 128 caracteres. Fica salva só como hash (Argon2), nunca a senha de verdade.
- Ao entrar, a API grava um cookie (`odr_session`) que vale por 30 dias. O JavaScript da página não consegue ler esse cookie, e não precisa: o navegador manda ele sozinho.
- Cada jogador só vê e mexe nas próprias fichas.
- Depois de 10 senhas erradas seguidas, o login daquele usuário fica bloqueado por 5 minutos.

Respostas de erro: `401` usuário ou senha incorretos (ou não está logado), `409` nome já em uso, `422` formato inválido, `429` tentativas demais. A mensagem vem em `detail`.

**No front**, todo `fetch` para a API precisa de `credentials: "include"`, senão o navegador não manda o cookie:

```js
const resposta = await fetch("http://localhost:8000/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({ username, password }),
});
```

Abra o site e a API pelo mesmo nome: `localhost` com `localhost`, ou `127.0.0.1` com `127.0.0.1`. Misturar os dois faz o navegador não mandar o cookie.

## Ficha

O front manda o que o jogador preenche, com os cinco atributos (`body` Corpo, `movement` Movimento, `mind` Mente, `soul` Alma, `charisma` Carisma, de 0 a 39). A API devolve a ficha com três campos a mais, calculados pelas regras do livro:

- `dice`: os dados de teste de cada atributo (ex.: Corpo 18 → `6d6`)
- `defenses`: Defesa (`defense`), Esquiva (`dodge`) e Bloqueio (`block`)
- `difficulty`: a DT de cada atributo

Esses três não precisam ser enviados; se vierem, são ignorados.

Os personagens ficam salvos no SQLite, em `data/odr.sqlite3` (criado sozinho na primeira vez que a API sobe, fora do Git).
