# Regras do livro de ODR usadas para calcular a ficha.
# Tudo aqui é conta pura (sem banco, sem API), para ficar fácil de testar e de conferir com o livro.

# Tabela "Atributo → Teste" do livro: o valor do atributo diz quais dados rolar.
# O 0 rola "1" (valor fixo, sem dado).
DICE_TABLE: dict[int, str] = {
    0: "1",     1: "1d2",   2: "1d4",   3: "1d6",   4: "1d8",
    5: "1d10",  6: "1d12",  7: "2d6",   8: "2d8",   9: "3d6",
    10: "2d10", 11: "2d12", 12: "3d8",  13: "4d6",  14: "3d10",
    15: "5d6",  16: "4d8",  17: "3d12", 18: "6d6",  19: "4d10",
    20: "7d6",  21: "4d12", 22: "6d8",  23: "8d6",  24: "5d10",
    25: "7d8",  26: "5d12", 27: "6d10", 28: "8d8",  29: "7d10",
    30: "6d12", 31: "8d10", 32: "7d12", 33: "9d10", 34: "8d12",
    35: "10d10", 36: "9d12", 37: "11d10", 38: "10d12", 39: "12d10",
}

# Maior valor que a tabela cobre
MAX_ATTRIBUTE = max(DICE_TABLE)


# Dados que o personagem rola em testes daquele atributo
def dice_for(value: int) -> str:
    return DICE_TABLE[value]


# Defesa passiva: o próprio Movimento
def passive_defense(movement: int) -> int:
    return movement


# Esquiva: Defesa passiva + ¼ do Movimento (arredonda para baixo)
def dodge(movement: int) -> int:
    return passive_defense(movement) + movement // 4


# Bloqueio: ¼ do Corpo + ¼ do Movimento (cada quarto arredonda para baixo)
def block(body: int, movement: int) -> int:
    return body // 4 + movement // 4


# DT de um atributo: metade do atributo + nível + 3 (arredonda para baixo)
def difficulty(value: int, level: int) -> int:
    return value // 2 + level + 3
