# PCMAT · Piràmides numèriques (Tasca diagnòstica)

Aplicació web interactiva de raonament numèric dissenyada per treballar la composició i descomposició aditiva, el càlcul mental i l'exploració d'estratègies d'optimització mitjançant piràmides numèriques de quatre pisos.

---

## Objectius pedagògics

- **Relacions aditives:** Comprendre que cada casella de la piràmide equival a la suma de les dues caselles que té just a sota ($c = a + b$), i aplicar l'operació inversa (resta) quan falta un dels sumands inferiors.
- **Pensament algebraic i optimització:** Descobrir com l'ordre dels quatre nombres de la base afecta el valor final del cim.
- **Autoregulació i descoberta guiada:** Utilitzar pistes contextuals i la validació immediata per detectar errors i provar noves ordenacions sense penalització.

---

## Funcionalitats principals

### 1. Tres modalitats de repte
- **Completa:** Piràmide amb caselles bloquejades i caselles buides que tenen solució única per propagació directa (sumes cap amunt i restes cap avall).
- **Cim màxim:** S'ofereixen 4 nombres diferents de l'**1 al 10**. L'alumnat els ha d'ordenar a la base i calcular les sumes per obtenir el cim més gran possible.
- **Cim mínim:** Amb 4 nombres diferents de l'**1 al 10**, cal trobar l'ordenació de la base que produeix el cim més petit possible.

### 2. Tres nivells de dificultat
1. **Inicial:** Sumes senzilles i introducció a les restes directes (base de l'1 al 9 en mode *Completa*).
2. **Intermedi:** Combinació de sumes i restes encadenades (base de l'1 al 15 en mode *Completa*).
3. **Avançat:** Reptes amb nombres més alts i deduccions des dels nivells superiors (base de l'1 al 25 en mode *Completa*).

### 3. Eines de suport a l'aprenentatge
- **Botó «Reordena»:** En els reptes de *Cim màxim* i *Cim mínim*, si totes les sumes són correctes però el cim obtingut no és l'òptim, l'aplicació permet tornar les fitxes a la safata per provar una nova combinació amb els mateixos quatre nombres.
- **Pistes intel·ligents («Una pista»):** Analitza l'estat actual de la piràmide per suggerir el següent pas lògic (una suma pendent, una resta o l'estratègia dels coeficients centrals).
- **Seguiment del progrés:** Comptador de piràmides resoltes, ratxa actual i millor ratxa desats automàticament al navegador (`localStorage`).

---

## Model matemàtic de la piràmide

En una piràmide de 4 files amb una base formada pels nombres $[a, b, c, d]$ d'esquerra a dreta:

- **Fila 3 (Base):** $a, \quad b, \quad c, \quad d$
- **Fila 2:** $a+b, \quad b+c, \quad c+d$
- **Fila 1:** $a+2b+c, \quad b+2c+d$
- **Fila 0 (Cim):** $\text{Cim} = a + 3b + 3c + d$

Com que els valors centrals ($b$ i $c$) tenen pes $3$ mentre que els extrems ($a$ i $d$) tenen pes $1$:
- Per obtenir el **cim màxim**, cal situar els dos nombres més grans al centre ($b, c$) i els dos més petits als extrems ($a, d$).
- Per obtenir el **cim mínim**, cal situar els dos nombres més petits al centre ($b, c$) i els dos més grans als extrems ($a, d$).

---

## Tecnologies utilitzades

- **React** (Hooks: `useState`, `useEffect`, `useMemo`, `useCallback`)
- **Tailwind CSS** per a l'estilització i el disseny adaptatiu
- **Lucide React** per a la iconografia
- **Web Storage API (`localStorage`)** per a la persistència d'estadístiques en local

---

## Instal·lació i execució en local

1. **Clona el repositori:**
   ```bash
   git clone https://github.com/el-teu-usuari/pcmat-piramides-numeriques.git
   cd pcmat-piramides-numeriques
   ```

2. **Instal·la les dependències:**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desenvolupament:**
   ```bash
   npm run dev
   ```

4. Obre l'adreça indicada al terminal (habitualment `http://localhost:5173`) al teu navegador.

---

## Estructura del projecte

```text
├── src/
│   ├── App.jsx          # Component principal amb tota la lògica i interfície de la piràmide
│   └── main.jsx         # Punt d'entrada de l'aplicació React
├── index.html           # Plantilla HTML principal
├── package.json         # Dependències i scripts del projecte
└── README.md            # Documentació del repositori
```

---

## Llicència

Projecte educatiu creat per a **PCMAT · Pensem i construïm matemàtiques**. Lliure per a ús docent i educatiu.