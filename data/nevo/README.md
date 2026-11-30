# NEVO food table

These two files are the Dutch food composition table **NEVO** (Nederlands Voedingsstoffenbestand),
published by **RIVM**, the Dutch National Institute for Public Health and the Environment.

- Source: NEVO online, https://nevo-online.rivm.nl
- Version: **NEVO online version 2025/9.0**
- `NEVO2025_v9.0.csv`: the foods and their nutrient values
- `NEVO2025_v9.0_Nutrienten_Nutrients.csv`: the legend of the nutrient codes and their units

The files are used **unchanged**. When the app is built, `src/nevo.ts` reads them and keeps, for
each food, the Dutch and English name, the synonyms, and per 100 g (or 100 ml): energy (kcal),
protein, available carbohydrate, fat, dietary fibre, sugars and sodium. Two things are derived
from the data rather than copied:

- salt is calculated from sodium (sodium × 2.5), as on EU food labels;
- drinks, soups and milk drinks are shown in ml, with 1 ml counted as 1 g.

Typical weights for countable foods (one egg, one slice of bread) are not part of NEVO; they are
in `src/basicFoods.ts`.

Required attribution, shown in the app next to basic foods and in Settings → About:

> Based on data from NEVO online version 2025/9.0, RIVM, Bilthoven
