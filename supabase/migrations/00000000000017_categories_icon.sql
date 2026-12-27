-- Ícone opcional por categoria (ex: "kitchen", "laundry"), escolhido num
-- conjunto fixo pelo front-end. Nulo cai no fallback de inicial colorida.

alter table categories add column icon text;
