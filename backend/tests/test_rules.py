import pytest

from app import rules


# A tabela cobre todos os valores de 0 a 39, sem buraco
def test_table_has_every_value() -> None:
    assert sorted(rules.DICE_TABLE) == list(range(40))


# Exemplos do próprio livro
@pytest.mark.parametrize(
    ("value", "dice"),
    [(0, "1"), (1, "1d2"), (10, "2d10"), (11, "2d12"), (19, "4d10"), (20, "7d6"), (39, "12d10")],
)
def test_dice_for(value: int, dice: str) -> None:
    assert rules.dice_for(value) == dice


# Defesas com Corpo 18 e Movimento 11 (números da ficha de exemplo)
def test_defenses() -> None:
    assert rules.passive_defense(11) == 11
    assert rules.dodge(11) == 13   # 11 + 2
    assert rules.block(18, 11) == 6  # 4 + 2


# Exemplo do livro: Corpo 10 no nível 5 dá DT 13
def test_difficulty() -> None:
    assert rules.difficulty(10, 5) == 13
