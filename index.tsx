import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  HelpCircle,
  Lock,
  RefreshCw,
  Lightbulb,
  RotateCcw,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Flag,
  Flame,
  Trophy,
  Check,
  AlertTriangle,
  Plus,
  TrendingUp,
  TrendingDown,
  Triangle,
  X,
  Sparkles,
  CheckCircle2,
  ArrowLeftRight
} from 'lucide-react';

/**
 * ESTRUCTURA DE LA PIRÀMIDE DE 4 FILES:
 * Fila 0 (Cim):       [0]
 * Fila 1:          [0]   [1]
 * Fila 2:       [0]   [1]   [2]
 * Fila 3 (Base): [0] [1] [2] [3]
 *
 * Relació: piramide[r][c] = piramide[r+1][c] + piramide[r+1][c+1]
 * Fórmula algebraica del cim a partir de la base [a, b, c, d]:
 * Cim = a + 3b + 3c + d
 * - Per al CIM MÀXIM: col·loquem els dos nombres més grans al centre (b i c) i els dos més petits als extrems (a i d).
 * - Per al CIM MÍNIM: col·loquem els dos nombres més petits al centre (b i c) i els dos més grans als extrems (a i d).
 */

// Constants de configuració de nivells i reptes
const LEVELS = [
  {
    id: 'inicial',
    num: 1,
    name: 'Inicial',
    descComplete: 'Comença amb sumes senzilles',
    descExtremes: "Base de l'1 al 10",
    rangeLabel: "Base de l'1 al 9",
    minBase: 1,
    maxBase: 9
  },
  {
    id: 'intermedi',
    num: 2,
    name: 'Intermedi',
    descComplete: 'Suma i trova el que falta',
    descExtremes: "Base de l'1 al 10",
    rangeLabel: "Base de l'1 al 15",
    minBase: 2,
    maxBase: 15
  },
  {
    id: 'avancat',
    num: 3,
    name: 'Avançat',
    descComplete: 'Un repte per anar més enllà',
    descExtremes: "Base de l'1 al 10",
    rangeLabel: "Base de l'1 al 25",
    minBase: 4,
    maxBase: 25
  }
];

const CHALLENGES = [
  {
    id: 'completa',
    title: 'Completa',
    subtitle: 'Descobreix els nombres que falten',
    headerTitle: 'Completem la piràmide',
    icon: Triangle
  },
  {
    id: 'maxim',
    title: 'Cim màxim',
    subtitle: 'Ordena la base per fer el cim més gran',
    headerTitle: 'Aconseguim el cim màxim',
    icon: TrendingUp
  },
  {
    id: 'minim',
    title: 'Cim mínim',
    subtitle: 'Ordena la base per fer el cim més petit',
    headerTitle: 'Aconseguim el cim mínim',
    icon: TrendingDown
  }
];

// Patrons de cel·les donades (row, col) que garanteixen solució única per propagació directa (suma o resta)
const UNIQUE_PATTERNS = {
  inicial: [
    // Exactament com a la captura: els 4 de la base + el primer de la fila 2 (5 donats, 5 per omplir)
    [[3, 0], [3, 1], [3, 2], [3, 3], [2, 0]],
    [[3, 0], [3, 1], [3, 2], [3, 3], [2, 2]],
    [[3, 0], [3, 1], [3, 2], [3, 3]]
  ],
  intermedi: [
    // 4 cel·les donades combinant base i nivells superiors (obliga a fer restes)
    [[3, 0], [3, 1], [2, 2], [1, 1]],
    [[3, 2], [3, 3], [2, 0], [1, 0]],
    [[3, 1], [3, 2], [2, 0], [2, 2]],
    [[3, 0], [2, 1], [2, 2], [0, 0]],
    [[3, 3], [2, 0], [2, 1], [0, 0]]
  ],
  avancat: [
    // 4 cel·les donades amb nombres més grans i restes encadenades
    [[3, 0], [2, 1], [1, 1], [0, 0]],
    [[3, 3], [2, 1], [1, 0], [0, 0]],
    [[3, 1], [2, 0], [1, 1], [0, 0]],
    [[3, 2], [2, 2], [1, 0], [0, 0]],
    [[2, 0], [2, 2], [1, 0], [0, 0]]
  ]
};

// Utilitat per generar un enter aleatori entre min i max inclosos
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Construeix la matriu completa de 4 files a partir de la base de 4 nombres
function buildFullPyramid(base) {
  const row3 = [...base];
  const row2 = [row3[0] + row3[1], row3[1] + row3[2], row3[2] + row3[3]];
  const row1 = [row2[0] + row2[1], row2[1] + row2[2]];
  const row0 = [row1[0] + row1[1]];
  return [row0, row1, row2, row3];
}

// Genera un nou repte segons el mode ('completa', 'maxim', 'minim') i el nivell
function generatePuzzle(challengeId, levelId, isFirstInitial = false) {
  const levelCfg = LEVELS.find((l) => l.id === levelId) || LEVELS[0];

  if (challengeId === 'completa') {
    // Si és el primer repte inicial, reproduïm un exemple clàssic molt clar (com 4, 3, 9, 9) o aleatori dins el rang
    let base;
    if (isFirstInitial && levelId === 'inicial') {
      base = [4, 3, 9, 9];
    } else {
      base = Array.from({ length: 4 }, () => randomInt(levelCfg.minBase, levelCfg.maxBase));
    }

    const solution = buildFullPyramid(base);
    const patterns = UNIQUE_PATTERNS[levelId] || UNIQUE_PATTERNS.inicial;
    const chosenPattern =
      isFirstInitial && levelId === 'inicial'
        ? patterns[0]
        : patterns[randomInt(0, patterns.length - 1)];

    const givenMap = Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: r + 1 }, () => false)
    );
    chosenPattern.forEach(([r, c]) => {
      givenMap[r][c] = true;
    });

    return {
      mode: 'completa',
      levelId,
      solution,
      givenMap,
      pool: [],
      targetPeak: solution[0][0]
    };
  } else {
    // Mode 'maxim' o 'minim': generem 4 nombres distints estrictament de l'1 al 10
    const candidates = Array.from({ length: 10 }, (_, i) => i + 1);
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = randomInt(0, i);
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const pool = candidates.slice(0, 4);

    const sortedAsc = [...pool].sort((a, b) => a - b);
    // Cim màxim: els dos més grans al mig -> [sortedAsc[0], sortedAsc[2], sortedAsc[3], sortedAsc[1]]
    const optimalBaseMax = [sortedAsc[0], sortedAsc[2], sortedAsc[3], sortedAsc[1]];
    // Cim mínim: els dos més petits al mig -> [sortedAsc[2], sortedAsc[0], sortedAsc[1], sortedAsc[3]]
    const optimalBaseMin = [sortedAsc[2], sortedAsc[0], sortedAsc[1], sortedAsc[3]];

    const targetPeak =
      challengeId === 'maxim'
        ? buildFullPyramid(optimalBaseMax)[0][0]
        : buildFullPyramid(optimalBaseMin)[0][0];

    return {
      mode: challengeId,
      levelId,
      solution: null,
      givenMap: Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: r + 1 }, () => false)
      ),
      pool: pool.map((val, idx) => ({ id: `tile-${idx}-${val}`, value: val })),
      targetPeak
    };
  }
}

export default function App() {
  // Estat de configuració del repte
  const [challengeId, setChallengeId] = useState('completa'); // 'completa' | 'maxim' | 'minim'
  const [levelId, setLevelId] = useState('inicial'); // 'inicial' | 'intermedi' | 'avancat'
  const [challengeNumber, setChallengeNumber] = useState(1);

  // Estat del puzle actual
  const [puzzle, setPuzzle] = useState(() => generatePuzzle('completa', 'inicial', true));

  // Matriu d'entrades de l'usuari (4 files: [1], [2], [3], [4])
  // En mode 'completa', conté strings per als buits.
  // En mode 'maxim'/'minim', les files 0..2 contenen strings i la fila 3 (base) guarda IDs de fitxes o null.
  const [userGrid, setUserGrid] = useState(() =>
    Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => ''))
  );
  const [baseSlots, setBaseSlots] = useState([null, null, null, null]); // Només per 'maxim' i 'minim'

  // Estat de validació, pistes i modal d'ajuda
  const [cellStatuses, setCellStatuses] = useState(() =>
    Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => 'idle'))
  ); // 'idle' | 'correct' | 'error' | 'hint'
  const [feedback, setFeedback] = useState({
    type: 'neutral', // 'neutral' | 'error' | 'warning' | 'success'
    text: 'Pensa, omple i comprova. Sense pressa.'
  });
  const [isSolved, setIsSolved] = useState(false);
  const [needsReorder, setNeedsReorder] = useState(false);
  const [discoveredPeak, setDiscoveredPeak] = useState(null);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Estadístiques persistents a localStorage
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem('pcmat_piramides_stats_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // Ignorem errors de lectura de localStorage
    }
    return { solved: 0, streak: 0, bestStreak: 0 };
  });

  useEffect(() => {
    try {
      localStorage.setItem('pcmat_piramides_stats_v1', JSON.stringify(stats));
    } catch (e) {
      // Ignorem errors d'escriptura
    }
  }, [stats]);

  // Reinicia l'estat visual de la piràmide quan es carrega un puzle nou
  const applyNewPuzzle = useCallback((nextPuzzle, incrementCounter = true) => {
    setPuzzle(nextPuzzle);
    setUserGrid(Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => '')));
    setBaseSlots([null, null, null, null]);
    setCellStatuses(
      Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => 'idle'))
    );
    setFeedback({
      type: 'neutral',
      text: 'Pensa, omple i comprova. Sense pressa.'
    });
    setIsSolved(false);
    setNeedsReorder(false);
    setDiscoveredPeak(null);
    if (incrementCounter) {
      setChallengeNumber((prev) => prev + 1);
    }
  }, []);

  // Canvi de modalitat de repte
  const handleSelectChallenge = (newChallengeId) => {
    if (newChallengeId === challengeId) return;
    setChallengeId(newChallengeId);
    const next = generatePuzzle(newChallengeId, levelId, false);
    applyNewPuzzle(next, true);
  };

  // Canvi de nivell de dificultat
  const handleSelectLevel = (newLevelId) => {
    if (newLevelId === levelId) return;
    setLevelId(newLevelId);
    const next = generatePuzzle(challengeId, newLevelId, false);
    applyNewPuzzle(next, true);
  };

  // Generar una nova piràmide dins el mateix repte i nivell
  const handleRefreshPuzzle = () => {
    const next = generatePuzzle(challengeId, levelId, false);
    applyNewPuzzle(next, true);
  };

  // Reiniciar les respostes actuals
  const handleResetInputs = () => {
    setUserGrid(Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => '')));
    setBaseSlots([null, null, null, null]);
    setCellStatuses(
      Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => 'idle'))
    );
    setFeedback({
      type: 'neutral',
      text: 'Pensa, omple i comprova. Sense pressa.'
    });
    setIsSolved(false);
    setNeedsReorder(false);
    setDiscoveredPeak(null);
  };

  // Reordena: retorna els 4 nombres de la base a la safata groga mantenint el mateix repte
  const handleReorder = () => {
    setUserGrid(Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => '')));
    setBaseSlots([null, null, null, null]);
    setCellStatuses(
      Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => 'idle'))
    );
    setNeedsReorder(false);
    setFeedback({
      type: 'neutral',
      text:
        puzzle.mode === 'maxim'
          ? 'Tria un nou ordre per als 4 nombres de la base per aconseguir un cim més gran.'
          : 'Tria un nou ordre per als 4 nombres de la base per aconseguir un cim més petit.'
    });
  };

  // Gestió d'escriptura en una cel·la numèrica
  const handleCellChange = (r, c, rawValue) => {
    if (isSolved) return;
    // Només permetem dígits enters positius (fins a 4 xifres)
    const cleaned = rawValue.replace(/[^0-9]/g, '').slice(0, 4);
    setUserGrid((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[r][c] = cleaned;
      return copy;
    });
    setCellStatuses((prev) => {
      const copy = prev.map((row) => [...row]);
      if (copy[r][c] === 'error' || copy[r][c] === 'hint') {
        copy[r][c] = 'idle';
      }
      return copy;
    });
    if (needsReorder) {
      setNeedsReorder(false);
    }
    if (feedback.type !== 'neutral') {
      setFeedback({ type: 'neutral', text: 'Pensa, omple i comprova. Sense pressa.' });
    }
  };

  // Clicar una fitxa del banc de nombres (modes Cim màxim / Cim mínim)
  const handlePoolTileClick = (tile) => {
    if (isSolved) return;
    // Si ja està col·locada, no fem res
    if (baseSlots.some((slot) => slot && slot.id === tile.id)) return;
    const firstEmptyIdx = baseSlots.findIndex((slot) => slot === null);
    if (firstEmptyIdx === -1) return;

    const updated = [...baseSlots];
    updated[firstEmptyIdx] = tile;
    setBaseSlots(updated);

    setCellStatuses((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[3][firstEmptyIdx] = 'idle';
      return copy;
    });
    if (needsReorder) {
      setNeedsReorder(false);
    }
    if (feedback.type !== 'neutral') {
      setFeedback({ type: 'neutral', text: 'Pensa, omple i comprova. Sense pressa.' });
    }
  };

  // Clicar un quadre de la base en mode Cim màxim/mínim per retornar la fitxa a la llista
  const handleBaseSlotClick = (slotIdx) => {
    if (isSolved) return;
    if (!baseSlots[slotIdx]) return;
    const updated = [...baseSlots];
    updated[slotIdx] = null;
    setBaseSlots(updated);

    setCellStatuses((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[3][slotIdx] = 'idle';
      return copy;
    });
    if (needsReorder) {
      setNeedsReorder(false);
    }
    if (feedback.type !== 'neutral') {
      setFeedback({ type: 'neutral', text: 'Pensa, omple i comprova. Sense pressa.' });
    }
  };

  // Càlcul del progrés (X de Y quadres omplerts)
  const progressInfo = useMemo(() => {
    if (puzzle.mode === 'completa') {
      let totalEditable = 0;
      let filledEditable = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c <= r; c++) {
          if (!puzzle.givenMap[r][c]) {
            totalEditable++;
            if (userGrid[r][c] !== '') filledEditable++;
          }
        }
      }
      return { filled: filledEditable, total: totalEditable };
    } else {
      // En Cim màxim/mínim hi ha 10 quadres (4 de base + 6 de sumes)
      let filled = baseSlots.filter((s) => s !== null).length;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c <= r; c++) {
          if (userGrid[r][c] !== '') filled++;
        }
      }
      return { filled, total: 10 };
    }
  }, [puzzle, userGrid, baseSlots]);

  const isAllFilled = progressInfo.filled === progressInfo.total;

  // Funció de Pista ("Una pista")
  const handleHint = () => {
    if (isSolved) return;

    if (puzzle.mode === 'completa') {
      // Busquem una cel·la buida o errònia que es pugui deduir immediatament (per suma directa o resta directe)
      const currentValues = Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: r + 1 }, (_, c) => {
          if (puzzle.givenMap[r][c]) return puzzle.solution[r][c];
          const parsed = parseInt(userGrid[r][c], 10);
          return !isNaN(parsed) && parsed === puzzle.solution[r][c] ? parsed : null;
        })
      );

      let targetCell = null;
      let hintExplanation = '';

      // 1. Mirem si alguna cel·la buida té els dos fills coneguts (suma)
      for (let r = 2; r >= 0 && !targetCell; r--) {
        for (let c = 0; c <= r; c++) {
          if (currentValues[r][c] === null) {
            const left = currentValues[r + 1][c];
            const right = currentValues[r + 1][c + 1];
            if (left !== null && right !== null) {
              targetCell = { r, c };
              hintExplanation = `Pista: suma els dos nombres de sota (${left} + ${right} = ${left + right}).`;
              break;
            }
          }
        }
      }

      // 2. Mirem si alguna cel·la buida es pot trobar restant des del pare
      if (!targetCell) {
        for (let r = 0; r < 3 && !targetCell; r++) {
          for (let c = 0; c <= r; c++) {
            const parent = currentValues[r][c];
            const left = currentValues[r + 1][c];
            const right = currentValues[r + 1][c + 1];
            if (parent !== null && left !== null && right === null) {
              targetCell = { r: r + 1, c: c + 1 };
              hintExplanation = `Pista: si el nombre de dalt és ${parent} i a l'esquerra hi ha ${left}, resta ${parent} − ${left} = ${parent - left}.`;
              break;
            }
            if (parent !== null && right !== null && left === null) {
              targetCell = { r: r + 1, c };
              hintExplanation = `Pista: si el nombre de dalt és ${parent} i a la dreta hi ha ${right}, resta ${parent} − ${right} = ${parent - right}.`;
              break;
            }
          }
        }
      }

      // 3. Si tot i així no n'hi ha cap d'immediat, agafem la primera no resolta
      if (!targetCell) {
        for (let r = 3; r >= 0 && !targetCell; r--) {
          for (let c = 0; c <= r; c++) {
            if (!puzzle.givenMap[r][c] && currentValues[r][c] === null) {
              targetCell = { r, c };
              hintExplanation = `Pista: hem descobert un dels quadres clau (${puzzle.solution[r][c]}) per ajudar-te a continuar.`;
              break;
            }
          }
        }
      }

      if (targetCell) {
        const { r, c } = targetCell;
        const correctVal = String(puzzle.solution[r][c]);
        setUserGrid((prev) => {
          const copy = prev.map((row) => [...row]);
          copy[r][c] = correctVal;
          return copy;
        });
        setCellStatuses((prev) => {
          const copy = prev.map((row) => [...row]);
          copy[r][c] = 'hint';
          return copy;
        });
        setFeedback({ type: 'neutral', text: hintExplanation });
      }
    } else {
      // Pista per a Cim màxim o Cim mínim
      const sorted = [...puzzle.pool].sort((a, b) => a.value - b.value);
      if (puzzle.mode === 'maxim') {
        const big1 = sorted[3].value;
        const big2 = sorted[2].value;
        setFeedback({
          type: 'neutral',
          text: `Pista: els nombres del centre de la base se sumen 3 vegades fins al cim! Posa els dos més grans (${big1} i ${big2}) al mig.`
        });
      } else {
        const small1 = sorted[0].value;
        const small2 = sorted[1].value;
        setFeedback({
          type: 'neutral',
          text: `Pista: els nombres del centre se sumen 3 vegades! Per fer el cim mínim, col·loca els dos més petits (${small1} i ${small2}) al mig de la base.`
        });
      }
    }
  };

  // Validació completa en prémer "Comprova →"
  const handleCheck = () => {
    if (!isAllFilled || isSolved) return;

    if (puzzle.mode === 'completa') {
      let allRight = true;
      let errorCount = 0;
      const nextStatuses = Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: r + 1 }, (_, c) => {
          if (puzzle.givenMap[r][c]) return 'idle';
          const val = parseInt(userGrid[r][c], 10);
          if (val === puzzle.solution[r][c]) {
            return 'correct';
          } else {
            allRight = false;
            errorCount++;
            return 'error';
          }
        })
      );

      setCellStatuses(nextStatuses);

      if (allRight) {
        const peak = puzzle.solution[0][0];
        setIsSolved(true);
        setDiscoveredPeak(peak);
        setFeedback({
          type: 'success',
          text: `Excel·lent! Has completat tota la piràmide correctament. El cim descobert és ${peak}.`
        });
        setStats((prev) => {
          const nextStreak = prev.streak + 1;
          return {
            solved: prev.solved + 1,
            streak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak)
          };
        });
      } else {
        setFeedback({
          type: 'error',
          text:
            errorCount === 1
              ? 'Gairebé! Hi ha 1 quadre marcat en vermell que no quadra. Revisa la suma o la resta.'
              : `Hi ha ${errorCount} quadres marcats en vermell. Recorda: cada nombre és la suma dels dos de sota.`
        });
        setStats((prev) => ({ ...prev, streak: 0 }));
      }
    } else {
      // Mode Cim màxim o Cim mínim
      const chosenBase = baseSlots.map((slot) => slot.value);
      const expectedPyramid = buildFullPyramid(chosenBase);

      let sumsOk = true;
      let errorCount = 0;
      const nextStatuses = Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: r + 1 }, (_, c) => {
          if (r === 3) return 'idle';
          const userVal = parseInt(userGrid[r][c], 10);
          if (userVal === expectedPyramid[r][c]) {
            return 'correct';
          } else {
            sumsOk = false;
            errorCount++;
            return 'error';
          }
        })
      );

      if (!sumsOk) {
        setNeedsReorder(false);
        setCellStatuses(nextStatuses);
        setFeedback({
          type: 'error',
          text: `Revisa les sumes marcades en vermell (${errorCount} ${
            errorCount === 1 ? 'error' : 'errors'
          }) abans de comprovar el cim.`
        });
        setStats((prev) => ({ ...prev, streak: 0 }));
        return;
      }

      // Les sumes són correctes; comprovem si ha assolit el cim màxim o mínim
      const userPeak = expectedPyramid[0][0];
      if (userPeak === puzzle.targetPeak) {
        // Tot perfecte!
        const allGreen = Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: r + 1 }, () => 'correct')
        );
        setCellStatuses(allGreen);
        setIsSolved(true);
        setNeedsReorder(false);
        setDiscoveredPeak(userPeak);
        setFeedback({
          type: 'success',
          text:
            puzzle.mode === 'maxim'
              ? `Fantàstic! Has trobat l'ordre òptim i has aconseguit el cim màxim possible: ${userPeak}.`
              : `Fantàstic! Has trobat l'ordre òptim i has aconseguit el cim mínim possible: ${userPeak}.`
        });
        setStats((prev) => {
          const nextStreak = prev.streak + 1;
          return {
            solved: prev.solved + 1,
            streak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak)
          };
        });
      } else {
        // Sumes bé, però no és el cim òptim: activem l'estat needsReorder i mostrem el botó "Reordena"
        setCellStatuses(nextStatuses);
        setNeedsReorder(true);
        setFeedback({
          type: 'warning',
          text:
            puzzle.mode === 'maxim'
              ? `Les sumes són correctes (cim = ${userPeak})! Però amb aquests nombres pots aconseguir un cim encara més gran. Prem «Reordena» per provar un altre ordre.`
              : `Les sumes són correctes (cim = ${userPeak})! Però amb aquests nombres pots aconseguir un cim encara més petit. Prem «Reordena» per provar un altre ordre.`
        });
        setStats((prev) => ({ ...prev, streak: 0 }));
      }
    }
  };

  const activeLevelObj = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  const activeChallengeObj = CHALLENGES.find((c) => c.id === challengeId) || CHALLENGES[0];
  const formattedChallengeNum = String(challengeNumber).padStart(2, '0');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#1F241D] font-sans selection:bg-[#F4DC7A] selection:text-[#2E4621]">
      {/* CAPÇALERA SUPERIOR BLANCA */}
      <header className="w-full bg-white border-b border-[#E8E4D8]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <span className="text-[22px] font-extrabold tracking-tight text-[#3D5A2D]">
              PCMAT
            </span>
            <span className="h-6 w-[1px] bg-[#DCD8CC]" aria-hidden="true" />
            <div className="text-[11px] leading-[1.25] text-[#5C6158] font-medium">
              <div>Pensem i construïm</div>
              <div>matemàtiques</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#DCD8CC] bg-white hover:bg-[#FAF8F2] text-[13px] font-medium text-[#3B4037] transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)] cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#5C6158]" />
            <span>Com funciona?</span>
          </button>
        </div>
      </header>

      {/* BARRA SECUNDÀRIA DAURADA / MOSTASSA SUAU */}
      <div className="w-full bg-[#F6DF7E] border-b border-[#EBD168]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between text-[11px] font-bold tracking-[0.06em] text-[#3B3829]">
          <span className="uppercase">TASCA DIAGNÒSTICA</span>
          <span className="font-semibold tracking-normal text-[12px] text-[#4A4633]">
            Raonament numèric
          </span>
        </div>
      </div>

      {/* CONTINGUT PRINCIPAL CENTRAT */}
      <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* TARGETA HERO PRINCIPAL */}
        <section className="rounded-2xl overflow-hidden border border-[#E6E1D3] shadow-[0_2px_10px_rgba(30,36,24,0.04)] bg-white relative">
          {/* Franja superior daurada subtil */}
          <div className="h-1.5 w-full bg-[#F2D874]" />
          <div className="flex flex-col md:flex-row">
            {/* Esquerra blanca */}
            <div className="flex-1 p-6 sm:p-8 flex items-start gap-5">
              <div className="w-14 h-14 rounded-full bg-[#3D5A2D] flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                <Search className="w-6 h-6 text-white stroke-[2.2]" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#5E6856]">
                  OBSERVEM · PENSEM · RESOLEM
                </p>
                <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#1E231C] tracking-tight leading-tight">
                  Piràmides numèriques
                </h1>
                <p className="text-[13.5px] sm:text-[14px] text-[#565B52] leading-relaxed max-w-[540px] pt-0.5">
                  Completa els quadres buits o ordena quatre nombres a la base per aconseguir el cim
                  màxim o mínim. Descobreix com canvia el resultat quan canvies l&apos;ordre dels
                  nombres.
                </p>
              </div>
            </div>

            {/* Panell lateral dret mostassa/daurat càlid */}
            <div className="md:w-[270px] bg-[#F2D874] px-6 py-6 flex flex-col items-center justify-center text-center border-t md:border-t-0 md:border-l border-[#E6CA63]">
              <div className="w-14 h-14 rounded-full bg-[#4B6334] text-white flex items-center justify-center text-[22px] font-extrabold shadow-sm mb-2.5">
                4
              </div>
              <div className="text-[13px] font-bold text-[#2D3324]">Quadres a la base</div>
              <div className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#4F4A32]">
                {discoveredPeak !== null ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3D5A2D]" />
                    <span className="font-bold text-[#2E4621]">
                      Cim descobert: {discoveredPeak}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-[#5A5233]" />
                    <span>Un cim per descobrir</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ESTRUCTURA EN DUES COLUMNES: ESQUERRA ESTRETA, DRETA AMPLA */}
        <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-start">
          {/* COLUMNA ESQUERRA */}
          <aside className="space-y-5">
            {/* Targeta: PREPAREM EL REPTE / Tria el teu nivell */}
            <div className="bg-white rounded-2xl border border-[#E6E1D3] p-5 shadow-[0_2px_8px_rgba(30,36,24,0.03)]">
              <p className="text-[10.5px] font-bold tracking-[0.07em] uppercase text-[#6D7268]">
                PREPAREM EL REPTE
              </p>
              <h2 className="text-[16px] font-extrabold text-[#1F241D] mt-0.5 mb-3.5">
                Tria el teu nivell
              </h2>

              <div className="space-y-2.5">
                {LEVELS.map((lvl) => {
                  const isActive = lvl.id === levelId;
                  const subDescription =
                    challengeId === 'completa' ? lvl.descComplete : lvl.descExtremes;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => handleSelectLevel(lvl.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#F2F6EE] border-[#4E6E3B] shadow-[0_1px_3px_rgba(61,90,45,0.08)]'
                          : 'bg-white border-[#E5E2D9] hover:border-[#C7C3B5] hover:bg-[#FCFBF8]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center ${
                              isActive
                                ? 'bg-[#3D5A2D] text-white'
                                : 'bg-[#F4DC7A] text-[#3A3520]'
                            }`}
                          >
                            {lvl.num}
                          </span>
                          <span className="text-[14px] font-bold text-[#1F241D]">{lvl.name}</span>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#4E6E3B] stroke-[2.5]" />}
                      </div>
                      <p className="text-[12px] text-[#5C6158] mt-1.5 leading-snug">
                        {subDescription}
                      </p>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11.5px] text-[#7A7E75] mt-3.5">
                Pots canviar de nivell quan vulguis.
              </p>
            </div>

            {/* Targeta verda oliva fosc: Com es relacionen? */}
            <div className="bg-[#3D5A2D] text-white rounded-2xl p-5 shadow-[0_3px_10px_rgba(45,68,32,0.14)]">
              <div className="w-9 h-9 rounded-full bg-[#F4DC7A] flex items-center justify-center mb-3.5">
                <Lightbulb className="w-4 h-4 text-[#2E4420] stroke-[2.3]" />
              </div>

              <h3 className="text-[15.5px] font-bold tracking-tight">Com es relacionen?</h3>
              <p className="text-[12.5px] text-[#E4ECE0] leading-relaxed mt-1">
                Cada nombre és la suma dels dos que té a sota.
              </p>

              {/* Diagrama visual 7 = 4 + 3 */}
              <div className="my-5 flex flex-col items-center">
                <div className="w-11 h-10 rounded-lg bg-[#F4DC7A] text-[#26351C] font-extrabold text-[15px] flex items-center justify-center shadow-sm">
                  7
                </div>
                <ArrowUp className="w-4 h-4 text-[#D8E5D0] my-1.5" />
                <div className="flex items-center gap-2">
                  <div className="w-11 h-10 rounded-lg bg-[#314A23] border border-[#658453] text-white font-bold text-[14px] flex items-center justify-center">
                    4
                  </div>
                  <div className="w-11 h-10 rounded-lg bg-[#314A23] border border-[#658453] text-white font-bold text-[14px] flex items-center justify-center">
                    3
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-[#547342]">
                <p className="text-[12px] text-[#E4ECE0] leading-relaxed">
                  {challengeId === 'completa'
                    ? 'Si falta un nombre de sota, prova de restar.'
                    : 'Prova diferents ordres a la base i observa com canvia el cim.'}
                </p>
              </div>
            </div>
          </aside>

          {/* COLUMNA DRETA */}
          <div className="space-y-5">
            {/* Selector de repte: Quin repte vols resoldre? */}
            <div className="bg-white rounded-2xl border border-[#E6E1D3] p-5 shadow-[0_2px_8px_rgba(30,36,24,0.03)]">
              <h2 className="text-[14px] font-bold text-[#1F241D] mb-3">
                Quin repte vols resoldre?
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CHALLENGES.map((ch) => {
                  const IconComponent = ch.icon;
                  const isActive = ch.id === challengeId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChallenge(ch.id)}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#F2F6EE] border-[#4E6E3B] shadow-[0_1px_3px_rgba(61,90,45,0.08)]'
                          : 'bg-white border-[#E5E2D9] hover:border-[#C7C3B5] hover:bg-[#FCFBF8]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <IconComponent
                          className={`w-4 h-4 ${
                            isActive ? 'text-[#3D5A2D]' : 'text-[#5C6158]'
                          }`}
                        />
                        <span className="text-[13.5px] font-bold text-[#1F241D]">{ch.title}</span>
                      </div>
                      <p className="text-[11.5px] text-[#5C6158] mt-1 leading-snug">
                        {ch.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TARGETA PRINCIPAL DE LA PIRÀMIDE INTERACTIVA */}
            <div className="bg-white rounded-2xl border border-[#E6E1D3] shadow-[0_2px_10px_rgba(30,36,24,0.04)] overflow-hidden">
              {/* Capçalera de targeta */}
              <div className="px-5 sm:px-6 py-4 border-b border-[#ECE8DC] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#3D5A2D] text-white font-bold text-[14px] flex items-center justify-center shrink-0">
                    {formattedChallengeNum}
                  </div>
                  <div>
                    <h3 className="text-[15.5px] font-extrabold text-[#1F241D] leading-tight">
                      {activeChallengeObj.headerTitle}
                    </h3>
                    <p className="text-[12px] text-[#6B7066] mt-0.5">
                      {challengeId === 'completa'
                        ? activeLevelObj.rangeLabel
                        : "Base de l'1 al 10"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-[#F4DC7A] text-[#35311E] text-[12px] font-bold">
                    {activeLevelObj.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleRefreshPuzzle}
                    title="Genera una nova piràmide"
                    aria-label="Genera una nova piràmide"
                    className="w-8 h-8 rounded-full border border-[#E3DFD3] bg-white hover:bg-[#FAF8F2] flex items-center justify-center text-[#565B52] transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Àrea de treball verd molt clar (#F4F7F1) */}
              <div className="bg-[#F4F7F1] px-4 sm:px-8 py-6 border-b border-[#E6ECE1] flex flex-col items-center">
                {/* Instrucció superior */}
                <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#526049] mb-5 text-center">
                  <Plus className="w-3.5 h-3.5 text-[#3D5A2D] shrink-0" />
                  <span>
                    {challengeId === 'completa'
                      ? 'Suma els dos nombres de sota'
                      : challengeId === 'maxim'
                      ? 'Ordena la base i suma per obtenir el cim màxim'
                      : 'Ordena la base i suma per obtenir el cim mínim'}
                  </span>
                </div>

                {/* CAIXA GROGA DE FITXES NOMÉS EN MODES CIM MÀXIM I CIM MÍNIM */}
                {challengeId !== 'completa' && (
                  <div className="w-full max-w-[440px] bg-[#F4DC7A] border border-[#E5C962] rounded-xl px-5 py-4 mb-6 text-center shadow-[0_1px_4px_rgba(120,98,20,0.08)]">
                    <p className="text-[12.5px] font-bold text-[#2D2A1B] mb-3">
                      Els quatre nombres de la base
                    </p>
                    <div className="flex items-center justify-center gap-2.5 mb-3">
                      {puzzle.pool.map((tile) => {
                        const isUsed = baseSlots.some((slot) => slot && slot.id === tile.id);
                        return (
                          <button
                            key={tile.id}
                            type="button"
                            disabled={isUsed || isSolved}
                            onClick={() => handlePoolTileClick(tile)}
                            className={`w-11 h-11 rounded-lg font-extrabold text-[16px] flex items-center justify-center transition-all ${
                              isUsed
                                ? 'bg-[#E9CE68] text-[#9A8944] border border-dashed border-[#C7B052] opacity-55 cursor-not-allowed'
                                : 'bg-white text-[#1F241D] border border-[#D4BC5B] shadow-sm hover:-translate-y-0.5 hover:shadow cursor-pointer active:translate-y-0'
                            }`}
                          >
                            {tile.value}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-[#4C462A] leading-relaxed max-w-[350px] mx-auto">
                      Utilitza cada nombre una sola vegada. Prem-los per col·locar-los
                      d&apos;esquerra a dreta. Prem un quadre de la base per tornar-lo a la llista.
                    </p>
                    <ArrowDown className="w-3.5 h-3.5 text-[#5D5636] mx-auto mt-1.5" />
                  </div>
                )}

                {/* PIRÀMIDE DE 4 FILES */}
                <div className="flex flex-col items-center gap-2.5 sm:gap-3 my-1 select-none">
                  {[0, 1, 2, 3].map((r) => (
                    <div key={r} className="flex items-center justify-center gap-2.5 sm:gap-3">
                      {Array.from({ length: r + 1 }, (_, c) => {
                        const status = cellStatuses[r][c];

                        // MODE COMPLETA
                        if (puzzle.mode === 'completa') {
                          const isGiven = puzzle.givenMap[r][c];
                          if (isGiven) {
                            return (
                              <div
                                key={`${r}-${c}`}
                                className="relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-xl bg-[#3D5A2D] text-white font-extrabold text-[19px] sm:text-[21px] flex items-center justify-center shadow-[0_2px_4px_rgba(38,58,27,0.18)]"
                              >
                                <Lock
                                  className="w-2.5 h-2.5 text-[#B8CCA9] absolute top-1.5 right-1.5"
                                  aria-hidden="true"
                                />
                                <span>{puzzle.solution[r][c]}</span>
                              </div>
                            );
                          }

                          // Cel·la editable en mode Completa
                          let borderAndBg =
                            'bg-white border-[#CBD2C6] text-[#1F241D] focus:border-[#3D5A2D] focus:ring-2 focus:ring-[#3D5A2D]/20';
                          if (status === 'correct') {
                            borderAndBg =
                              'bg-[#E6F4EA] border-[#3D7A47] text-[#1E4625] font-extrabold';
                          } else if (status === 'error') {
                            borderAndBg =
                              'bg-[#FDECEC] border-[#D9534F] text-[#9B2226] font-extrabold';
                          } else if (status === 'hint') {
                            borderAndBg =
                              'bg-[#FEF7DC] border-[#D4A92A] text-[#3A2E08] font-extrabold';
                          }

                          return (
                            <input
                              key={`${r}-${c}`}
                              type="text"
                              inputMode="numeric"
                              aria-label={`Fila ${r + 1}, quadre ${c + 1}`}
                              placeholder="?"
                              value={userGrid[r][c]}
                              disabled={isSolved}
                              onChange={(e) => handleCellChange(r, c, e.target.value)}
                              className={`w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-xl border-[1.5px] text-center text-[19px] sm:text-[21px] font-bold placeholder:text-[#7E8579] placeholder:font-semibold outline-none transition-all shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${borderAndBg}`}
                            />
                          );
                        }

                        // MODES CIM MÀXIM I CIM MÍNIM
                        if (r === 3) {
                          // Fila 3 (Base): slots clicables per ordenar els 4 nombres
                          const placedTile = baseSlots[c];
                          const isSuccessAll = status === 'correct' && isSolved;
                          return (
                            <button
                              key={`${r}-${c}`}
                              type="button"
                              onClick={() => handleBaseSlotClick(c)}
                              disabled={!placedTile || isSolved}
                              aria-label={`Base posició ${c + 1}`}
                              className={`w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-xl border-[1.5px] text-[19px] sm:text-[21px] font-extrabold flex items-center justify-center transition-all ${
                                isSuccessAll
                                  ? 'bg-[#E6F4EA] border-[#3D7A47] text-[#1E4625]'
                                  : placedTile
                                  ? 'bg-[#F6E394] border-[#C9AE46] text-[#2B2614] shadow-sm hover:bg-[#F2DA7B] cursor-pointer'
                                  : 'bg-white border-[#CBD2C6] text-[#7E8579] font-semibold cursor-default'
                              }`}
                            >
                              {placedTile ? placedTile.value : '?'}
                            </button>
                          );
                        }

                        // Files 0, 1, 2 en mode Cim màxim/mínim: inputs numèrics per calcular sumes
                        let borderAndBg =
                          'bg-white border-[#CBD2C6] text-[#1F241D] focus:border-[#3D5A2D] focus:ring-2 focus:ring-[#3D5A2D]/20';
                        if (status === 'correct') {
                          borderAndBg =
                            'bg-[#E6F4EA] border-[#3D7A47] text-[#1E4625] font-extrabold';
                        } else if (status === 'error') {
                          borderAndBg =
                            'bg-[#FDECEC] border-[#D9534F] text-[#9B2226] font-extrabold';
                        }

                        return (
                          <input
                            key={`${r}-${c}`}
                            type="text"
                            inputMode="numeric"
                            aria-label={`Fila ${r + 1}, quadre ${c + 1}`}
                            placeholder="?"
                            value={userGrid[r][c]}
                            disabled={isSolved}
                            onChange={(e) => handleCellChange(r, c, e.target.value)}
                            className={`w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-xl border-[1.5px] text-center text-[19px] sm:text-[21px] font-bold placeholder:text-[#7E8579] placeholder:font-semibold outline-none transition-all shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${borderAndBg}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* LLEGENDA SOTA LA PIRÀMIDE */}
                <div className="mt-6 flex items-center justify-center gap-5 text-[11.5px] text-[#5C6158]">
                  {challengeId === 'completa' ? (
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-[3px] bg-[#3D5A2D] inline-block" />
                      <span>Nombre donat</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-[3px] bg-[#F4DC7A] border border-[#C9AE46] inline-block" />
                      <span>Ordena els 4 nombres</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-[3px] bg-white border border-[#B8BFB2] inline-block" />
                    <span>El teu nombre</span>
                  </div>
                </div>
              </div>

              {/* BARRA DE PROGRÉS, FEEDBACK I BOTONS D'ACCIÓ */}
              <div className="px-5 sm:px-6 py-4 bg-white space-y-3.5">
                {/* Comptador de progrés + barretes individuals */}
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[12px] font-medium text-[#5C6158]">
                    {progressInfo.filled} de {progressInfo.total} quadres omplerts
                  </span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: progressInfo.total }, (_, idx) => {
                      const activeBar = idx < progressInfo.filled;
                      return (
                        <span
                          key={idx}
                          className={`h-1.5 w-3.5 sm:w-4 rounded-full transition-colors ${
                            activeBar ? 'bg-[#3D5A2D]' : 'bg-[#DFDDD3]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Missatge d'estat / feedback pedagògic */}
                <div
                  className={`text-[12.5px] leading-relaxed rounded-lg transition-colors ${
                    feedback.type === 'success'
                      ? 'bg-[#EDF7F0] text-[#225431] px-3.5 py-2.5 border border-[#BFE0C9] font-medium flex items-center gap-2'
                      : feedback.type === 'error'
                      ? 'bg-[#FDF0F0] text-[#9B2226] px-3.5 py-2.5 border border-[#F1C4C4] font-medium'
                      : feedback.type === 'warning'
                      ? 'bg-[#FEF8E6] text-[#6D5311] px-3.5 py-2.5 border border-[#EED996] font-medium'
                      : 'text-[#5C6158]'
                  }`}
                >
                  {feedback.type === 'success' && (
                    <Sparkles className="w-4 h-4 text-[#3D5A2D] shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>

                {/* Fila de botons inferiors */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={handleHint}
                      disabled={isSolved}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#4B5246] hover:text-[#2B3524] disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      <Lightbulb className="w-4 h-4 text-[#6B7562]" />
                      <span>Una pista</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetInputs}
                      disabled={progressInfo.filled === 0 && !isSolved}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#8A8E85] hover:text-[#4B5246] disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reinicia</span>
                    </button>
                  </div>

                  {isSolved ? (
                    <button
                      type="button"
                      onClick={handleRefreshPuzzle}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D5A2D] hover:bg-[#314A23] text-white text-[13px] font-bold shadow-sm transition-all cursor-pointer"
                    >
                      <span>Següent piràmide</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : needsReorder && challengeId !== 'completa' ? (
                    <button
                      type="button"
                      onClick={handleReorder}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F4DC7A] hover:bg-[#EDD05C] border border-[#D8B946] text-[#2B2614] text-[13px] font-extrabold shadow-sm transition-all cursor-pointer"
                    >
                      <ArrowLeftRight className="w-4 h-4 text-[#3D5A2D]" />
                      <span>Reordena</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCheck}
                      disabled={!isAllFilled}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                        isAllFilled
                          ? 'bg-[#3D5A2D] hover:bg-[#314A23] text-white shadow-sm cursor-pointer'
                          : 'bg-[#B9C4B1] text-white/95 cursor-not-allowed'
                      }`}
                    >
                      <span>Comprova</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* TARGETA D'ESTADÍSTIQUES INFERIORS */}
            <div className="bg-white rounded-2xl border border-[#E6E1D3] px-5 py-4 shadow-[0_2px_8px_rgba(30,36,24,0.03)]">
              <div className="grid grid-cols-3 divide-x divide-[#ECE8DC]">
                {/* Piràmides resoltes */}
                <div className="flex items-center justify-center gap-3 px-2">
                  <div className="w-9 h-9 rounded-full bg-[#FDF4D1] flex items-center justify-center shrink-0">
                    <Flag className="w-4 h-4 text-[#B88B14]" />
                  </div>
                  <div>
                    <div className="text-[17px] font-extrabold text-[#1F241D] leading-none">
                      {stats.solved}
                    </div>
                    <div className="text-[11px] text-[#6B7066] mt-1">Piràmides resoltes</div>
                  </div>
                </div>

                {/* Ratxa actual */}
                <div className="flex items-center justify-center gap-3 px-2">
                  <div className="w-9 h-9 rounded-full bg-[#FDF4D1] flex items-center justify-center shrink-0">
                    <Flame className="w-4 h-4 text-[#C67D12]" />
                  </div>
                  <div>
                    <div className="text-[17px] font-extrabold text-[#1F241D] leading-none">
                      {stats.streak}
                    </div>
                    <div className="text-[11px] text-[#6B7066] mt-1">Ratxa actual</div>
                  </div>
                </div>

                {/* Millor ratxa */}
                <div className="flex items-center justify-center gap-3 px-2">
                  <div className="w-9 h-9 rounded-full bg-[#FDF4D1] flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4 text-[#B88B14]" />
                  </div>
                  <div>
                    <div className="text-[17px] font-extrabold text-[#1F241D] leading-none">
                      {stats.bestStreak}
                    </div>
                    <div className="text-[11px] text-[#6B7066] mt-1">Millor ratxa</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* PEU DE PÀGINA */}
      <footer className="w-full border-t border-[#E8E4D8] mt-8">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11.5px] text-[#6F746A]">
          <div>PCMAT · Piràmides numèriques</div>
          <div>• El progrés es desa en aquest dispositiu</div>
        </div>
      </footer>

      {/* MODAL EXPLICATIU "? COM FUNCIONA?" */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E6E1D3] max-w-lg w-full p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ECE8DC] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#3D5A2D] text-white flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </span>
                <h3 className="text-[17px] font-extrabold text-[#1F241D]">
                  Com funcionen les piràmides numèriques?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg text-[#6B7066] hover:bg-[#FAF8F2] cursor-pointer"
                aria-label="Tanca"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13.5px] text-[#4A4F46] leading-relaxed">
              <p>
                En una <strong>piràmide numèrica</strong>, cada casella és sempre igual a la{' '}
                <strong>suma dels dos nombres que té just a sota</strong>.
              </p>

              <div className="bg-[#F4F7F1] border border-[#DCE5D5] rounded-xl p-3.5 space-y-2">
                <p className="font-bold text-[#2E4621] text-[13px]">Els tres reptes disponibles:</p>
                <ul className="list-disc pl-5 space-y-1 text-[12.5px]">
                  <li>
                    <strong>Completa:</strong> descobreix els nombres que falten sumant cap amunt o
                    restant quan et donen un nombre superior.
                  </li>
                  <li>
                    <strong>Cim màxim:</strong> ordena els 4 nombres a la base perquè el nombre del
                    cim sigui el més gran possible.
                  </li>
                  <li>
                    <strong>Cim mínim:</strong> ordena els 4 nombres a la base perquè el nombre del
                    cim sigui el més petit possible.
                  </li>
                </ul>
              </div>

              <p className="text-[12.5px] text-[#6B7066]">
                <strong>Consell matemàtic:</strong> els dos nombres que col·loquis al centre de la
                base contribueixen tres vegades al cim, mentre que els dels extrems només hi
                contribueixen una vegada!
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 rounded-xl bg-[#3D5A2D] hover:bg-[#314A23] text-white text-[13px] font-bold cursor-pointer"
              >
                Entesos, comencem!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}