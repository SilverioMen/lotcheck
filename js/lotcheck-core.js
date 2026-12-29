// LotCheck rules: how a product name and batch number are compared with the official alert data (WHO and NAFDAC Nigeria).
// Pure functions, no page and no network, so the page, the shared bridge and the tests
// all use the same code. The verdict is always computed here, never by a model.

/**
 * The three verdicts and the texts that go with them, in English and French. The texts
 * name no source: check() adds the sources of each result.
 */
export const VERDICTS = {
  match: {
    en: "Matches an official alert",
    fr: "Correspond à une alerte officielle",
    explanation: {
      en: "The product and this batch number are listed in an official alert. Do not sell, dispense or use this batch: keep it aside and report it to your national medicines regulatory authority or pharmacovigilance centre. Read the official alert for its exact advice.",
      fr: "Le produit et ce numéro de lot figurent dans une alerte officielle. Ne vendez pas, ne délivrez pas et n'utilisez pas ce lot : mettez-le de côté et signalez-le à votre autorité nationale de réglementation pharmaceutique ou à votre centre de pharmacovigilance. Lisez l'alerte officielle pour ses recommandations exactes.",
    },
  },
  product_named: {
    en: "Product named in an official alert, batch not listed",
    fr: "Produit cité dans une alerte officielle, lot non listé",
    explanation: {
      en: "This product is named in an official alert, but this batch number is not listed. Compare the packaging, labels and batch details with the official alert, and report it to your national medicines regulatory authority if in doubt.",
      fr: "Ce produit est cité dans une alerte officielle, mais ce numéro de lot n'y figure pas. Comparez l'emballage, les étiquettes et les détails du lot avec l'alerte officielle, et signalez-le à votre autorité nationale de réglementation pharmaceutique en cas de doute.",
    },
  },
  no_alert: {
    en: "No alert found in these sources",
    fr: "Aucune alerte trouvée dans ces sources",
    explanation: {
      en: "No alert in LotCheck's data names this product. This is NOT proof that the product is genuine or of good quality: these alerts cover only cases reported to and published by these authorities.",
      fr: "Aucune alerte dans les données de LotCheck ne cite ce produit. Ce n'est PAS une preuve que le produit est authentique ou de bonne qualité : ces alertes ne couvrent que les cas signalés à ces autorités et publiés par elles.",
    },
  },
};

/**
 * The sources' names, as results show them.
 */
export const SOURCE_NAMES = {
  who: { en: "WHO", fr: "OMS" },
  nafdac: { en: "NAFDAC Nigeria", fr: "NAFDAC (Nigeria)" },
};

/**
 * Each kind of alert, as result cards show it.
 */
export const KIND_LABELS = {
  falsified: { en: "falsified", fr: "falsifié" },
  substandard: { en: "substandard", fr: "de qualité inférieure" },
  recall: { en: "recalled", fr: "rappelé" },
  diverted: { en: "diverted", fr: "détourné" },
  unregistered: { en: "unregistered", fr: "non enregistré" },
  other: { en: "other", fr: "autre" },
};

/**
 * Always shown with a result: what LotCheck can and cannot tell.
 */
export const LIMITS = {
  en: "LotCheck only compares what you type with published official alerts (WHO, NAFDAC Nigeria). It cannot tell whether a medicine is genuine or safe. It is not medical advice and is not affiliated with WHO or NAFDAC.",
  fr: "LotCheck compare seulement ce que vous saisissez avec les alertes officielles publiées (OMS, NAFDAC Nigeria). Il ne peut pas dire si un médicament est authentique ou sûr. Ce n'est pas un avis médical et LotCheck n'est affilié ni à l'OMS ni à la NAFDAC.",
};

/**
 * Where to report, for every verdict.
 */
export const WHAT_TO_DO = {
  en: "If in doubt, contact your national medicines regulatory authority or pharmacovigilance centre (in Nigeria, NAFDAC). WHO asks for information about the products in its alerts at rapidalert@who.int.",
  fr: "En cas de doute, contactez votre autorité nationale de réglementation pharmaceutique ou votre centre de pharmacovigilance (au Nigeria, la NAFDAC). L'OMS recueille les informations sur les produits de ses alertes à rapidalert@who.int.",
};

/**
 * Words that say nothing about which product it is, such as the dosage form.
 */
const IGNORED_WORDS = new Set([
  "and", "the", "for", "with", "of", "de", "du", "des", "la", "le", "les", "et", "en", "pour",
  "tablet", "tablets", "tab", "tabs", "capsule", "capsules", "caps", "syrup", "syrups", "sirop",
  "injection", "injectable", "inj", "solution", "suspension", "oral", "drops", "cream", "ointment",
  "powder", "vial", "vials", "ampoule", "ampoules", "infusion", "film", "coated", "comprime",
  "comprimes", "gelule", "gelules", "usp", "bp", "ip", "mg", "ml", "mcg", "iu", "units", "unit",
  "box", "pack", "batch", "lot", "medicine", "medicament", "product", "produit",
]);

/**
 * Compares product names and batch numbers with the official alert data (WHO and NAFDAC Nigeria).
 */
export class LotCheck {
  /** Longest product name or batch number accepted, as in the page's form. */
  static MAX_PRODUCT = 120;
  static MAX_BATCH = 40;
  /** Most alerts listed in one result, to keep it short. */
  static MAX_ALERTS = 8;

  /**
   * Normalise a batch number: upper case, and no spaces, dashes or dots.
   *
   * :param batch: The batch number as typed or as printed in an alert.
   * :return: The normalised batch number, or "" when there is none.
   */
  static normalizeBatch(batch) {
    return String(batch || "")
      .toUpperCase()
      .replace(/[\s.\-\u2010-\u2015\u2212]/g, "");
  }

  /**
   * Split a product name or ingredient into words that can identify a product.
   *
   * :param text: A product name, brand or active ingredient.
   * :return: The lower-case words, without accents, dosages or dosage forms.
   */
  static tokens(text) {
    const words = String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/[^a-z0-9]+/);
    const kept = [];
    for (const word of words) {
      // Dosages and numbers such as "500mg" or "20" do not name a product.
      if (word.length < 3 || /\d/.test(word) || IGNORED_WORDS.has(word)) {
        continue;
      }
      kept.push(word);
    }
    return kept;
  }

  /**
   * Normalise a product name for comparing two queries: lower case, single spaces.
   *
   * :param product: The product name.
   * :return: The normalised name.
   */
  static normalizeProduct(product) {
    return String(product || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  /**
   * Check the input of a look-up before running it.
   *
   * :param product: The product name, brand or active ingredient.
   * :param batch: The batch (lot) number, or "".
   * :return: {ok: true} or {ok: false, reason, field}.
   */
  static validate(product, batch) {
    const name = String(product || "").trim();
    if (!name) {
      return { ok: false, reason: "Enter a product name, brand or active ingredient.", field: "product" };
    }
    if (name.length > LotCheck.MAX_PRODUCT) {
      return { ok: false, reason: `Keep the product name under ${LotCheck.MAX_PRODUCT} characters.`, field: "product" };
    }
    if (LotCheck.tokens(name).length === 0) {
      return { ok: false, reason: "The product name needs at least one word of 3 or more letters, such as a brand or an active ingredient.", field: "product" };
    }
    if (String(batch || "").trim().length > LotCheck.MAX_BATCH) {
      return { ok: false, reason: `Keep the batch number under ${LotCheck.MAX_BATCH} characters.`, field: "batch" };
    }
    return { ok: true };
  }

  /**
   * Tell whether a product in an alert matches the query words.
   *
   * :param product: A product from an alert.
   * :param words: The query's words from tokens().
   * :return: True when one query word is a word of the product's name or active ingredient.
   */
  static productMatches(product, words) {
    const own = new Set([...LotCheck.tokens(product.name), ...LotCheck.tokens(product.active_ingredient)]);
    return words.some(word => own.has(word));
  }

  /**
   * The citation every answer carries: alert number, date and the official links.
   *
   * :param alert: An alert.
   * :return: The citation fields.
   */
  static citation(alert) {
    const kind = KIND_LABELS[alert.kind] ? alert.kind : "other";
    return {
      source: alert.source,
      source_id: alert.source_id,
      kind: alert.kind,
      kind_label: { ...KIND_LABELS[kind] },
      alert_no: alert.alert_no || "(no number)",
      date: alert.date,
      title: alert.title,
      page_url: alert.page_url,
      pdf_url: alert.pdf_url,
    };
  }

  /**
   * Compare a product and batch with every alert and compute the verdict.
   *
   * :param data: The data file's content, with alerts and coverage.
   * :param product: The product name, brand or active ingredient.
   * :param batch: The batch (lot) number, or "" to check the product only.
   * :return: The result with the verdict, citations and texts, or {ok: false, reason, field}.
   */
  static check(data, product, batch) {
    const valid = LotCheck.validate(product, batch);
    if (!valid.ok) {
      return valid;
    }
    const words = LotCheck.tokens(product);
    const wanted = LotCheck.normalizeBatch(batch);
    const matches = [];
    const named = [];
    const elsewhere = [];
    for (const alert of data.alerts) {
      const hits = [];
      const namedProducts = [];
      for (const item of alert.products) {
        const productHit = LotCheck.productMatches(item, words);
        // A batch of "" (not legible, or all batches) never matches.
        const batchHits = wanted ? item.batches.filter(b => b.batch && LotCheck.normalizeBatch(b.batch) === wanted) : [];
        if (productHit && batchHits.length) {
          hits.push(LotCheck.productSummary(item, batchHits));
        } else if (productHit) {
          namedProducts.push(LotCheck.productSummary(item, []));
        } else if (batchHits.length) {
          elsewhere.push({ ...LotCheck.citation(alert), product: item.name });
        }
      }
      if (hits.length) {
        matches.push({ ...LotCheck.citation(alert), summary: alert.summary, products: hits });
      } else if (namedProducts.length) {
        named.push({ ...LotCheck.citation(alert), summary: alert.summary, products: LotCheck.mergeNamed(namedProducts) });
      }
    }
    let code = "no_alert";
    if (matches.length) {
      code = "match";
    } else if (named.length) {
      code = "product_named";
    }
    const verdict = VERDICTS[code];
    // Name the sources of the alerts found, or every source checked when none was found.
    const listed = code === "match" ? matches : named;
    const ids = listed.length ? [...new Set(listed.map(a => a.source_id))] : Object.keys(data.coverage.by_source || { who: 1 });
    const sources = { en: LotCheck.sourceList(ids, "en"), fr: LotCheck.sourceList(ids, "fr") };
    const lead = { en: ids.length > 1 ? "Sources" : "Source", fr: ids.length > 1 ? "Sources" : "Source" };
    return {
      ok: true,
      query: {
        product: String(product).trim(),
        batch: String(batch || "").trim(),
        product_normalized: LotCheck.normalizeProduct(product),
        batch_normalized: wanted,
        words_compared: words,
      },
      verdict: {
        code: code,
        label: { en: verdict.en, fr: verdict.fr },
        explanation: {
          en: `${verdict.explanation.en} ${lead.en}: ${sources.en}.`,
          fr: `${verdict.explanation.fr} ${lead.fr} : ${sources.fr}.`,
        },
        sources: sources,
      },
      sources_checked: LotCheck.sourceList(Object.keys(data.coverage.by_source || { who: 1 }), "en"),
      batch_given: Boolean(wanted),
      matches: matches.slice(0, LotCheck.MAX_ALERTS),
      product_alerts: named.slice(0, LotCheck.MAX_ALERTS),
      product_alerts_total: named.length,
      batch_in_other_products: elsewhere.slice(0, LotCheck.MAX_ALERTS),
      what_to_do: WHAT_TO_DO,
      limits: LIMITS,
      data: LotCheck.dataStamp(data),
    };
  }

  /**
   * Name a list of sources.
   *
   * :param ids: Source ids, such as ["who", "nafdac"].
   * :param language: "en" or "fr".
   * :return: The names, joined with commas.
   */
  static sourceList(ids, language) {
    return ids.map(id => (SOURCE_NAMES[id] || { en: id, fr: id })[language]).join(", ");
  }

  /**
   * Keep what a result shows about one product in an alert.
   *
   * :param item: A product from an alert.
   * :param batchHits: Its batches that matched, or [] when only the product matched.
   * :return: The product's summary.
   */
  static productSummary(item, batchHits) {
    const notes = [];
    if (item.note) {
      notes.push(item.note);
    }
    for (const b of item.batches) {
      // Notes such as "All batches" or two spellings of one batch matter even when the
      // batch itself did not match.
      if (b.note && !notes.includes(b.note)) {
        notes.push(b.note);
      }
    }
    const summary = {
      name: item.name,
      active_ingredient: item.active_ingredient,
      stated_manufacturer: item.stated_manufacturer,
      identified_in: item.identified_in,
      listed_batches: item.batches.filter(b => b.batch).length,
      notes: notes.slice(0, 6),
    };
    if (batchHits.length) {
      summary.matched_batches = batchHits.map(b => ({ batch: b.batch, expiry: b.expiry, mfg: b.mfg, note: b.note }));
    }
    return summary;
  }

  /**
   * Merge products of one alert that share a name, such as one product found in two
   * countries, so a result lists each product once.
   *
   * :param products: Product summaries from productSummary().
   * :return: The merged list.
   */
  static mergeNamed(products) {
    const byName = new Map();
    for (const item of products) {
      const key = item.name.toLowerCase();
      const seen = byName.get(key);
      if (!seen) {
        byName.set(key, { ...item, identified_in: [...item.identified_in], notes: [...item.notes] });
        continue;
      }
      seen.listed_batches += item.listed_batches;
      for (const country of item.identified_in) {
        if (!seen.identified_in.includes(country)) {
          seen.identified_in.push(country);
        }
      }
      for (const note of item.notes) {
        if (!seen.notes.includes(note) && seen.notes.length < 6) {
          seen.notes.push(note);
        }
      }
    }
    return [...byName.values()];
  }

  /**
   * Say which data a result was computed from.
   *
   * :param data: The data file's content.
   * :return: The number of alerts, the last alert date and the build date.
   */
  static dataStamp(data) {
    return {
      alerts: data.coverage.alerts,
      last_alert_date: data.coverage.last_alert_date,
      build_date: data.coverage.build_date,
      sources: LotCheck.sourceList(Object.keys(data.coverage.by_source || { who: 1 }), "en"),
    };
  }

  /**
   * Find alerts by product, ingredient, country or words of the title.
   *
   * :param data: The data file's content.
   * :param query: Words to look for, or "".
   * :param country: A country name, or "".
   * :return: Up to 10 alerts, newest first, with citations, or {ok: false, reason}.
   */
  static search(data, query, country) {
    const words = LotCheck.tokens(query);
    const place = LotCheck.normalizeProduct(country);
    if (!words.length && !place) {
      return { ok: false, reason: "Give a product, an active ingredient or a country to search for.", field: "query" };
    }
    const found = [];
    for (const alert of data.alerts) {
      const title = new Set(LotCheck.tokens(alert.title));
      const wordHit = !words.length || words.some(w => title.has(w)) || alert.products.some(p => LotCheck.productMatches(p, words));
      const placeHit = !place || alert.products.some(p => p.identified_in.some(c => LotCheck.normalizeProduct(c).includes(place)));
      if (wordHit && placeHit) {
        found.push(alert);
      }
    }
    return {
      ok: true,
      total: found.length,
      alerts: found.slice(0, 10).map(alert => ({
        ...LotCheck.citation(alert),
        summary: alert.summary,
        products: [...new Set(alert.products.map(p => p.name))].slice(0, 6),
        countries: [...new Set(alert.products.flatMap(p => p.identified_in))],
      })),
      note: "To check one batch, use the batch check. A search result is not a verdict.",
      data: LotCheck.dataStamp(data),
    };
  }

  /**
   * The part of an alert number that identifies it, such as "2/2025" for "N°2/2025".
   *
   * :param alertNo: An alert number as written anywhere.
   * :return: The key, or "".
   */
  static alertKey(alertNo) {
    const text = String(alertNo || "");
    const numbered = /(\d{1,3})\s*\/\s*(\d{4})/.exec(text);
    if (numbered) {
      return `${Number(numbered[1])}/${numbered[2]}`;
    }
    const plain = /(\d{1,4})/.exec(text);
    return plain ? plain[1] : "";
  }

  /**
   * Return one alert with all its products and batches.
   *
   * :param data: The data file's content.
   * :param alertNo: The alert number, such as "N°2/2025" or "2/2025".
   * :return: The matching alerts, or {ok: false, reason}.
   */
  static getAlert(data, alertNo) {
    const key = LotCheck.alertKey(alertNo);
    const found = key ? data.alerts.filter(a => LotCheck.alertKey(a.alert_no) === key) : [];
    if (!found.length) {
      return { ok: false, reason: `No alert numbered "${String(alertNo).trim()}" is in LotCheck's data.`, field: "alert_no" };
    }
    return {
      ok: true,
      alerts: found.slice(0, 3).map(alert => ({
        ...LotCheck.citation(alert),
        summary: alert.summary,
        products: alert.products,
      })),
      data: LotCheck.dataStamp(data),
    };
  }

  /**
   * The coverage numbers the page shows at the top.
   *
   * :param data: The data file's content.
   * :return: The coverage summary and the data source.
   */
  static coverage(data) {
    const c = data.coverage;
    const bySource = {};
    for (const [id, part] of Object.entries(c.by_source || {})) {
      bySource[id] = {
        name: part.name,
        publisher: part.publisher,
        list_url: part.list_url,
        alerts: part.alerts,
        batches: part.batches,
        countries: part.countries,
        first_alert_date: part.first_alert_date,
        last_alert_date: part.last_alert_date,
        note: part.note,
      };
    }
    return {
      alerts: c.alerts,
      products: c.products,
      batches: c.batches,
      countries: c.countries,
      first_alert_date: c.first_alert_date,
      last_alert_date: c.last_alert_date,
      build_date: c.build_date,
      by_source: bySource,
    };
  }
}
