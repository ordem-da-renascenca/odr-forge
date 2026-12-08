from typing import Annotated

from pydantic import BaseModel, Field, computed_field, model_validator

from app import rules

# Valor de atributo: de 0 até o fim da tabela de dados do livro (39)
AttributeValue = Annotated[int, Field(ge=0, le=rules.MAX_ATTRIBUTE)]

# Vantagens: cada linha da ficha tem 4 bolinhas, então vai de 0 a 4
AdvantageLevel = Annotated[int, Field(ge=0, le=4)]


# Barra com valor atual e máximo (vida, mana e XP)
class Bar(BaseModel):
    current: int = Field(ge=0)
    max: int = Field(ge=1)


# Os cinco atributos do livro (Alma é o antigo Espírito)
class Attributes(BaseModel):
    body: AttributeValue      # Corpo
    movement: AttributeValue  # Movimento
    mind: AttributeValue      # Mente
    soul: AttributeValue      # Alma
    charisma: AttributeValue  # Carisma


# Uma informação para cada atributo (usado nos dados e nas DTs que a API calcula)
class PerAttribute[T](BaseModel):
    body: T
    movement: T
    mind: T
    soul: T
    charisma: T


# Defesa, Esquiva e Bloqueio (calculados pela API)
class Defenses(BaseModel):
    defense: int  # Defesa passiva
    dodge: int    # Esquiva
    block: int    # Bloqueio


# Vantagens marcadas em cada atributo (as bolinhas da ficha)
class Advantages(BaseModel):
    body: AdvantageLevel = 0
    movement: AdvantageLevel = 0
    mind: AdvantageLevel = 0
    soul: AdvantageLevel = 0
    charisma: AdvantageLevel = 0


# O que o jogador preenche na ficha (usado para criar e para editar)
class CharacterBase(BaseModel):
    player_name: str = Field(min_length=1, max_length=60)      # Nome do jogador
    character_name: str = Field(min_length=1, max_length=60)   # Nome do personagem
    level: int = Field(default=1, ge=1)                         # Nível
    xp: Bar = Bar(current=0, max=100)
    health: Bar                                                 # Vida
    mana: Bar
    reputation: int = Field(default=0, ge=-100, le=100)        # Reputação (slider de -100 a 100)
    class_name: str = Field(default="", max_length=60)          # Classe
    subclass: str = Field(default="", max_length=60)            # Subclasse
    attributes: Attributes
    advantages: Advantages = Advantages()
    resistances: list[str] = Field(default_factory=list, max_length=4)  # A ficha tem 4 linhas

    # Vida e mana não podem passar do máximo (o XP pode, é o que faz subir de nível)
    @model_validator(mode="after")
    def check_bars(self) -> "CharacterBase":
        for name in ("health", "mana"):
            bar: Bar = getattr(self, name)
            if bar.current > bar.max:
                raise ValueError(f"{name}: o valor atual não pode passar do máximo")
        return self


# O que o front manda para criar um personagem
class CharacterCreate(CharacterBase):
    pass


# O que o front manda para salvar a ficha (substitui tudo)
class CharacterUpdate(CharacterBase):
    pass


# O que a API devolve: a ficha com o id e os valores calculados pelas regras.
# O front não manda dados, defesas nem DTs: a API calcula a partir dos atributos.
class CharacterRead(CharacterBase):
    id: int

    # Dados de teste de cada atributo, pela tabela do livro (ex.: 18 → "6d6")
    @computed_field
    @property
    def dice(self) -> PerAttribute[str]:
        values = self.attributes.model_dump()
        return PerAttribute[str](**{name: rules.dice_for(value) for name, value in values.items()})

    # Defesa, Esquiva e Bloqueio, pelas fórmulas do livro
    @computed_field
    @property
    def defenses(self) -> Defenses:
        body, movement = self.attributes.body, self.attributes.movement
        return Defenses(
            defense=rules.passive_defense(movement),
            dodge=rules.dodge(movement),
            block=rules.block(body, movement),
        )

    # DT de cada atributo (metade do atributo + nível + 3)
    @computed_field
    @property
    def difficulty(self) -> PerAttribute[int]:
        values = self.attributes.model_dump()
        return PerAttribute[int](**{name: rules.difficulty(value, self.level) for name, value in values.items()})
