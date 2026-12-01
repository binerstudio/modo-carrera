-- ===== MODO CARRERA 12.19 · NEGOCIACIÓN CON PROBABILIDADES EN EL SERVIDOR =====
-- 100 ofertas al valor de mercado por jugadores del catálogo del mundo (de muchas ligas), con su importancia real en el
-- plantel, años de contrato, edad y economía del club, usando la MISMA función que usan las compras (privado.decidir_ia).
-- No se aceptan todas: hay aceptaciones, contraofertas y rechazos. Solo lee (no compra nada).
-- Resultado de la corrida del 01/12/2026: acepta 32 · contraoferta 37 · rechaza 31 (24 ligas distintas).
with m as (select * from public.mundo_jugadores where valor >= 1 order by md5(clave || 'semilla-prueba') limit 100),
d as (select m.*, privado.decidir_ia(m.valor, m.valor,
   (select case when count(*) < 3 then 'figura' when count(*) < 11 then 'titular' else 'suplente' end from public.mundo_jugadores o where o.club = m.club and o.grl > m.grl),
   privado.anos_contrato(m.clave), m.edad, privado.eco_club(null, m.club), false, 1) r from m)
select r ->> 't' resultado, count(*) n, round(avg((r ->> 'p')::numeric), 2) p_media, count(distinct liga_key) ligas from d group by 1 order by 1;
