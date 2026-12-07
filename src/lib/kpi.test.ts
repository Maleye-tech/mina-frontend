import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import {
  aggregateHistory,
  comparisonLabel,
  computeTrend,
  firstError,
  formatDate,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatPercent,
  isForbidden,
  periodLabel,
  periodWindows,
  settle,
  withinWindow,
  type PeriodKey,
} from "./kpi";

const numberFormat = (maxFractionDigits: number) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: maxFractionDigits });

describe("formatNumber", () => {
  it("renvoie un tiret pour les valeurs invalides", () => {
    expect(formatNumber(null)).toBe("—");
    expect(formatNumber(undefined)).toBe("—");
    expect(formatNumber(Number.NaN)).toBe("—");
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe("—");
    expect(formatNumber(Number.NEGATIVE_INFINITY)).toBe("—");
  });

  it("formate avec la locale française et zéro décimale par défaut", () => {
    expect(formatNumber(1234.56)).toBe(numberFormat(0).format(1234.56));
    expect(formatNumber(0)).toBe("0");
  });

  it("respecte le nombre maximal de décimales", () => {
    expect(formatNumber(1.2345, 2)).toBe(numberFormat(2).format(1.2345));
    expect(formatNumber(1.5, 3)).toBe(numberFormat(3).format(1.5));
  });
});

describe("formatPercent", () => {
  it("renvoie un tiret pour les valeurs invalides", () => {
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(undefined)).toBe("—");
    expect(formatPercent(Number.NaN)).toBe("—");
  });

  it("ajoute le symbole pourcentage", () => {
    expect(formatPercent(12.345, 1)).toBe(`${numberFormat(1).format(12.345)} %`);
    expect(formatPercent(100)).toBe(`${numberFormat(1).format(100)} %`);
  });
});

describe("formatDuration", () => {
  it("renvoie 0 min pour les valeurs invalides ou négatives", () => {
    expect(formatDuration(null)).toBe("0 min");
    expect(formatDuration(undefined)).toBe("0 min");
    expect(formatDuration(Number.NaN)).toBe("0 min");
    expect(formatDuration(0)).toBe("0 min");
    expect(formatDuration(-30)).toBe("0 min");
  });

  it("arrondit les secondes en minutes", () => {
    expect(formatDuration(30)).toBe("1 min");
    expect(formatDuration(29)).toBe("0 min");
    expect(formatDuration(90)).toBe("2 min");
  });

  it("affiche les heures et minutes", () => {
    expect(formatDuration(3599)).toBe("1 h");
    expect(formatDuration(3600)).toBe("1 h");
    expect(formatDuration(5400)).toBe("1 h 30");
    expect(formatDuration(7260)).toBe("2 h 01");
  });
});

describe("formatDate", () => {
  it("renvoie un tiret pour les valeurs vides ou invalides", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate(undefined)).toBe("—");
    expect(formatDate("")).toBe("—");
    expect(formatDate("pas-une-date")).toBe("—");
  });

  it("formate une date ISO", () => {
    const iso = "2024-03-15T12:00:00.000Z";
    expect(formatDate(iso)).toBe(
      new Date(iso).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    );
  });
});

describe("formatDateTime", () => {
  it("renvoie un tiret pour les valeurs vides ou invalides", () => {
    expect(formatDateTime(null)).toBe("—");
    expect(formatDateTime("")).toBe("—");
    expect(formatDateTime("nope")).toBe("—");
  });

  it("formate une date et une heure", () => {
    const iso = "2024-03-15T08:30:00.000Z";
    expect(formatDateTime(iso)).toBe(
      new Date(iso).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  });
});

describe("computeTrend", () => {
  it("renvoie null si une valeur manque ou est invalide", () => {
    expect(computeTrend(null, 100)).toBeNull();
    expect(computeTrend(100, null)).toBeNull();
    expect(computeTrend(undefined, undefined)).toBeNull();
    expect(computeTrend(Number.NaN, 1)).toBeNull();
  });

  it("détecte une hausse", () => {
    expect(computeTrend(120, 100)).toEqual({ direction: "up", delta: 20, percent: 20 });
  });

  it("détecte une baisse", () => {
    expect(computeTrend(80, 100)).toEqual({ direction: "down", delta: -20, percent: -20 });
  });

  it("détecte une valeur stable", () => {
    expect(computeTrend(100, 100)).toEqual({ direction: "flat", delta: 0, percent: 0 });
  });

  it("gère une base précédente nulle", () => {
    expect(computeTrend(100, 0)).toEqual({ direction: "up", delta: 100, percent: null });
  });

  it("utilise la valeur absolue comme dénominateur", () => {
    expect(computeTrend(-50, -100)).toEqual({ direction: "up", delta: 50, percent: 50 });
  });

  it("arrondit le pourcentage à une décimale", () => {
    expect(computeTrend(1, 3)).toEqual({ direction: "down", delta: -2, percent: -66.7 });
  });
});

describe("periodLabel / comparisonLabel", () => {
  it("renvoie le libellé de chaque période", () => {
    expect(periodLabel("30")).toBe("30 derniers jours");
    expect(periodLabel("90")).toBe("90 derniers jours");
    expect(periodLabel("365")).toBe("12 derniers mois");
  });

  it("renvoie un libellé générique pour une période inconnue", () => {
    expect(periodLabel("7" as PeriodKey)).toBe("la période sélectionnée");
  });

  it("décrit la période de comparaison", () => {
    expect(comparisonLabel("30")).toBe("vs les 30 jours précédents");
    expect(comparisonLabel("90")).toBe("vs les 90 jours précédents");
    expect(comparisonLabel("365")).toBe("vs les 12 mois précédents");
  });
});

describe("periodWindows", () => {
  it("calcule les fenêtres courante et précédente", () => {
    const now = Date.UTC(2024, 0, 31);
    const span = 30 * 24 * 60 * 60 * 1000;
    expect(periodWindows("30", now)).toEqual({
      current: { start: now - span, end: now },
      previous: { start: now - 2 * span, end: now - span },
    });
  });

  it("adapte la durée selon la période", () => {
    const now = Date.UTC(2024, 0, 31);
    const { current } = periodWindows("365", now);
    expect(current.end - current.start).toBe(365 * 24 * 60 * 60 * 1000);
  });
});

describe("withinWindow", () => {
  const window = { start: 1000, end: 2000 };

  it("accepte les bornes incluses", () => {
    expect(withinWindow(new Date(1000).toISOString(), window)).toBe(true);
    expect(withinWindow(new Date(2000).toISOString(), window)).toBe(true);
  });

  it("rejette les valeurs hors fenêtre ou invalides", () => {
    expect(withinWindow(new Date(999).toISOString(), window)).toBe(false);
    expect(withinWindow(new Date(2001).toISOString(), window)).toBe(false);
    expect(withinWindow(null, window)).toBe(false);
    expect(withinWindow("pas-une-date", window)).toBe(false);
  });
});

describe("aggregateHistory", () => {
  const window = {
    start: Date.UTC(2024, 0, 1),
    end: Date.UTC(2024, 0, 31, 23, 59, 59),
  };

  it("agrège uniquement les sessions de la fenêtre", () => {
    const result = aggregateHistory(
      [
        {
          completed_at: "2024-01-15T10:00:00.000Z",
          correct_count: 8,
          total_questions: 10,
          time_spent_seconds: 300,
        },
        {
          completed_at: "2024-01-20T10:00:00.000Z",
          correct_count: 5,
          total_questions: 10,
          time_spent_seconds: 200,
        },
        {
          completed_at: "2023-12-15T10:00:00.000Z",
          correct_count: 100,
          total_questions: 100,
          time_spent_seconds: 9999,
        },
      ],
      window,
    );

    expect(result).toEqual({
      sessions: 2,
      correctAnswers: 13,
      totalQuestions: 20,
      studySeconds: 500,
      successRate: 65,
    });
  });

  it("traite les champs manquants comme zéro", () => {
    const result = aggregateHistory(
      [{ completed_at: "2024-01-10T10:00:00.000Z", correct_count: null }],
      window,
    );

    expect(result).toEqual({
      sessions: 1,
      correctAnswers: 0,
      totalQuestions: 0,
      studySeconds: 0,
      successRate: null,
    });
  });

  it("ignore les sessions sans date de fin", () => {
    const result = aggregateHistory([{ completed_at: null }], window);
    expect(result).toEqual({
      sessions: 0,
      correctAnswers: 0,
      totalQuestions: 0,
      studySeconds: 0,
      successRate: null,
    });
  });
});

describe("settle", () => {
  it("encapsule une valeur résolue", async () => {
    await expect(settle(Promise.resolve(42))).resolves.toEqual({ ok: true, value: 42 });
  });

  it("capture le statut d'une ApiError", async () => {
    await expect(settle(Promise.reject(new ApiError(403, "Accès refusé.")))).resolves.toEqual({
      ok: false,
      error: "Accès refusé.",
      status: 403,
    });
  });

  it("capture une erreur générique sans statut", async () => {
    await expect(settle(Promise.reject(new Error("Boom")))).resolves.toEqual({
      ok: false,
      error: "Boom",
      status: null,
    });
  });

  it("gère un rejet non-Error", async () => {
    await expect(settle(Promise.reject("oups"))).resolves.toEqual({
      ok: false,
      error: "Erreur inconnue.",
      status: null,
    });
  });
});

describe("isForbidden", () => {
  it("reconnaît une réponse 403", () => {
    expect(isForbidden({ ok: false, error: "x", status: 403 })).toBe(true);
  });

  it("rejette les autres erreurs et les succès", () => {
    expect(isForbidden({ ok: false, error: "x", status: 401 })).toBe(false);
    expect(isForbidden({ ok: true, value: 1 })).toBe(false);
  });
});

describe("firstError", () => {
  it("renvoie la première erreur rencontrée", () => {
    expect(
      firstError(
        { ok: true, value: 1 },
        { ok: false, error: "premier", status: null },
        { ok: false, error: "second", status: null },
      ),
    ).toBe("premier");
  });

  it("renvoie null quand tout réussit", () => {
    expect(firstError({ ok: true, value: 1 })).toBeNull();
  });
});
