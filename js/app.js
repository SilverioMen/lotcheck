// The LotCheck page: the check form, the result panel, the coverage numbers and the
// language switch. It exports one page object, App.page, whose methods the page's own
// form and the assistant's actions both call, so both follow the same rules.
import { LotCheck, SOURCE_NAMES } from "./lotcheck-core.js";
import { AlertData } from "./alert-data.js";
import { TEXTS, TITLE, STATUS_TEXTS, RESULT_TEXTS, REASONS_FR, PAGE_FACTS } from "./i18n.js";

/**
 * The page object: state, operations and rendering.
 */
export class App {
  /** The one page object, made when this module loads. */
  static page = null;

  /** The network name, as in agent-manifest.json. */
  static NETWORK = "lotcheck";

  /**
   * Create the page object and start loading the data.
   *
   * :param doc: The page's document.
   */
  constructor(doc) {
    this.doc = doc;
    this.language = "en";
    this.data = null;
    this.latest = null;
    this.form = doc.getElementById("check-form");
    this.productInput = doc.getElementById("product-input");
    this.batchInput = doc.getElementById("batch-input");
    this.result = doc.getElementById("result");
    this.ready = AlertData.load().then(this.onData.bind(this));
    this.ready.catch(this.onDataFailed.bind(this));
  }

  /**
   * Keep the loaded data and show the coverage numbers.
   *
   * :param data: The data file's content.
   * :return: The data.
   */
  onData(data) {
    this.data = data;
    this.renderCoverage();
    return data;
  }

  /**
   * Say on the page that the data could not be loaded.
   *
   * :param error: The load error.
   */
  onDataFailed(error) {
    console.error("LotCheck data failed to load", error);
    this.result.hidden = false;
    this.result.replaceChildren(App.el("p", RESULT_TEXTS.loadFailed[this.language], "error"));
  }

  /**
   * Connect the page's own form, examples and language buttons.
   */
  bind() {
    this.form.addEventListener("submit", this.onSubmit.bind(this));
    this.productInput.addEventListener("input", App.clearValidity);
    this.batchInput.addEventListener("input", App.clearValidity);
    for (const id of ["example-1", "example-2", "example-3"]) {
      const button = this.doc.getElementById(id);
      button.addEventListener("click", this.onExample.bind(this, button));
    }
    this.doc.getElementById("lang-en").addEventListener("click", this.setLanguage.bind(this, "en"));
    this.doc.getElementById("lang-fr").addEventListener("click", this.setLanguage.bind(this, "fr"));
    const url = this.networkUrl();
    for (const id of ["network-url", "network-url-code", "network-url-label"]) {
      this.doc.getElementById(id).textContent = url;
    }
  }

  /**
   * Remove a field's error message once the visitor types again.
   *
   * :param event: The input event.
   */
  static clearValidity(event) {
    event.target.setCustomValidity("");
  }

  /**
   * Run the check from the page's own form.
   *
   * :param event: The submit event.
   * :return: A promise of the result.
   */
  async onSubmit(event) {
    event.preventDefault();
    const result = await this.showCheck(this.productInput.value, this.batchInput.value);
    if (!result.ok) {
      const field = result.field === "batch" ? this.batchInput : this.productInput;
      field.setCustomValidity(this.language === "fr" && REASONS_FR[result.reason] ? REASONS_FR[result.reason] : result.reason);
      field.reportValidity();
      return result;
    }
    // Only the page's own form moves focus, so a screen reader reads the verdict next.
    this.result.focus();
    return result;
  }

  /**
   * Fill the form with an example and check it.
   *
   * :param button: The example button.
   * :return: A promise of the result.
   */
  onExample(button) {
    this.productInput.value = button.dataset.product || "";
    this.batchInput.value = button.dataset.batch || "";
    return this.onSubmit({ preventDefault() {} });
  }

  /**
   * The address other sites use for this network: this folder, then the network name.
   *
   * :return: The network URL.
   */
  networkUrl() {
    return new URL(App.NETWORK, new URL("./", this.doc.URL)).href;
  }

  /**
   * Read the page's state as plain data, for the assistant.
   *
   * :return: A promise of the language, coverage, the form, the latest result shown, the
   *   page's facts and the network URL.
   */
  async getState() {
    await this.ready;
    return {
      page_language: this.language,
      coverage: LotCheck.coverage(this.data),
      form: {
        product: this.productInput.value,
        batch: this.batchInput.value,
      },
      result_on_page: this.latest ? {
        product: this.latest.query.product,
        batch: this.latest.query.batch,
        verdict: this.latest.verdict.code,
        verdict_label: this.latest.verdict.label,
      } : null,
      page_facts: PAGE_FACTS,
      network_url: this.networkUrl(),
    };
  }

  /**
   * Check a product and batch without changing the page.
   *
   * :param product: The product name, brand or active ingredient.
   * :param batch: The batch number, or "".
   * :return: A promise of the result, or {ok: false, reason, field}.
   */
  async checkLot(product, batch) {
    await this.ready;
    return LotCheck.check(this.data, product, batch);
  }

  /**
   * Check a product and batch, and show it in the page's form and result panel.
   *
   * :param product: The product name, brand or active ingredient.
   * :param batch: The batch number, or "".
   * :return: A promise of the result, or {ok: false, reason, field} with nothing changed.
   */
  async showCheck(product, batch) {
    const result = await this.checkLot(product, batch);
    if (!result.ok) {
      return result;
    }
    this.productInput.value = result.query.product;
    this.batchInput.value = result.query.batch;
    // An old error message must not sit next to a new result.
    this.productInput.setCustomValidity("");
    this.batchInput.setCustomValidity("");
    this.latest = result;
    this.renderResult();
    return result;
  }

  /**
   * Find alerts by product, ingredient or country.
   *
   * :param query: Words to look for.
   * :param country: A country, or "".
   * :return: A promise of the alerts found.
   */
  async searchAlerts(query, country) {
    await this.ready;
    return LotCheck.search(this.data, query, country);
  }

  /**
   * Return one alert in full.
   *
   * :param alertNo: The alert number.
   * :return: A promise of the alert.
   */
  async getAlert(alertNo) {
    await this.ready;
    return LotCheck.getAlert(this.data, alertNo);
  }

  /**
   * Switch the page's main texts between English and French.
   *
   * :param language: "en" or "fr".
   * :return: The language now shown.
   */
  setLanguage(language) {
    this.language = language === "fr" ? "fr" : "en";
    for (const [id, text] of Object.entries(TEXTS)) {
      this.doc.getElementById(id).textContent = text[this.language];
    }
    this.doc.getElementById("html-root").setAttribute("lang", this.language);
    this.doc.title = TITLE[this.language];
    this.renderStatus();
    this.doc.getElementById("lang-en").setAttribute("aria-pressed", String(this.language === "en"));
    this.doc.getElementById("lang-fr").setAttribute("aria-pressed", String(this.language === "fr"));
    if (this.data) {
      this.renderCoverage();
    }
    if (this.latest) {
      this.renderResult();
    }
    return this.language;
  }

  /**
   * Set the assistant's status line, in the page's language.
   *
   * :param key: A key of STATUS_TEXTS, or null to keep the current one.
   */
  setStatus(key) {
    if (key) {
      this.status = key;
    }
    this.renderStatus();
  }

  /**
   * Show the assistant's status line in the page's language.
   */
  renderStatus() {
    const key = this.status || "connecting";
    this.doc.getElementById("assistant-status").textContent = STATUS_TEXTS[key][this.language];
  }

  /**
   * Make one coverage tile.
   *
   * :param title: The tile's title.
   * :param rows: Pairs of number and label.
   * :return: The tile.
   */
  static tile(title, rows) {
    const tile = App.el("div", "", "stat");
    tile.append(App.el("p", title, "stat-title"));
    for (const [value, label] of rows) {
      const row = App.el("p", "", "stat-row");
      row.append(App.el("strong", String(value)), ` ${label}`);
      tile.append(row);
    }
    return tile;
  }

  /**
   * Show the coverage tiles, one for all sources and one per source, and the build date.
   */
  renderCoverage() {
    const c = this.data.coverage;
    const t = RESULT_TEXTS;
    const lang = this.language;
    const tiles = [App.tile(t.allSources[lang], [
      [c.alerts, t.covAlerts[lang]],
      [c.batches, t.covBatches[lang]],
      [c.countries, t.covCountries[lang]],
      [c.last_alert_date || "-", t.covLatest[lang]],
    ])];
    for (const [id, part] of Object.entries(c.by_source || {})) {
      tiles.push(App.tile(SOURCE_NAMES[id] ? SOURCE_NAMES[id][lang] : part.name, [
        [part.alerts, t.covAlerts[lang]],
        [part.batches, t.covBatches[lang]],
        [part.last_alert_date || "-", t.covLatest[lang]],
      ]));
    }
    this.doc.getElementById("coverage-tiles").replaceChildren(...tiles);
    this.doc.getElementById("footer-build").textContent = `${t.stamp[this.language]}: ${c.alerts} ${t.alerts[this.language]} ${c.last_alert_date}, ${t.built[this.language]} ${c.build_date}.`;
  }

  /**
   * Make an element with text and a class.
   *
   * :param tag: The tag name.
   * :param text: Its text, or "".
   * :param className: Its class, or "".
   * :return: The element.
   */
  static el(tag, text = "", className = "") {
    const element = App.document.createElement(tag);
    if (text) {
      element.textContent = text;
    }
    if (className) {
      element.className = className;
    }
    return element;
  }

  /**
   * Make a link that opens the official source in a new tab.
   *
   * :param href: The address.
   * :param text: The link text.
   * :return: The link.
   */
  static link(href, text) {
    const a = App.el("a", text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  /**
   * Show the latest result: verdict, what was checked, the alerts with their links, what
   * to do and the limits.
   */
  renderResult() {
    const r = this.latest;
    const lang = this.language;
    const t = RESULT_TEXTS;
    const nodes = [];
    const badge = App.el("div", "", `verdict verdict-${r.verdict.code}`);
    badge.append(App.el("p", r.verdict.label[lang], "verdict-label"), App.el("p", r.verdict.explanation[lang], "verdict-text"));
    nodes.push(badge);
    const batchText = r.query.batch ? `${t.batch[lang]} ${r.query.batch}` : t.noBatch[lang];
    nodes.push(App.el("p", `${t.searched[lang]}: ${r.query.product} · ${batchText}`, "query"));
    for (const alert of [...r.matches, ...r.product_alerts]) {
      nodes.push(this.alertCard(alert));
    }
    if (r.product_alerts_total > r.product_alerts.length) {
      nodes.push(App.el("p", `+${r.product_alerts_total - r.product_alerts.length} ${t.more[lang]}`, "muted"));
    }
    if (r.batch_in_other_products.length) {
      const warn = App.el("div", "", "other-products");
      warn.append(App.el("p", t.otherProducts[lang]));
      const list = App.el("ul");
      for (const item of r.batch_in_other_products) {
        const source = SOURCE_NAMES[item.source_id] ? SOURCE_NAMES[item.source_id][lang] : item.source;
        const li = App.el("li", `${item.product} (${source}, ${item.alert_no}, ${item.date || t.dateUnknown[lang]}) `);
        li.append(App.link(item.pdf_url || item.page_url, t.pdf[lang]));
        list.append(li);
      }
      warn.append(list);
      nodes.push(warn);
    }
    nodes.push(App.el("p", r.what_to_do[lang], "todo"));
    nodes.push(App.el("p", r.limits[lang], "muted"));
    this.result.replaceChildren(...nodes);
    this.result.hidden = false;
    this.result.setAttribute("tabindex", "-1");
  }

  /**
   * Make the card for one alert in a result.
   *
   * :param alert: An alert from the result, with its citation and products.
   * :return: The card element.
   */
  alertCard(alert) {
    const lang = this.language;
    const t = RESULT_TEXTS;
    const card = App.el("article", "", "alert-card");
    const tags = App.el("p", "", "alert-tags");
    const source = SOURCE_NAMES[alert.source_id] ? SOURCE_NAMES[alert.source_id][lang] : alert.source;
    tags.append(App.el("span", `${t.source[lang]}: ${source}`, `tag tag-${alert.source_id}`), " ", App.el("span", `${t.kind[lang]}: ${alert.kind_label[lang]}`, `tag tag-kind tag-${alert.kind}`));
    card.append(tags);
    card.append(App.el("p", `${alert.alert_no} · ${alert.date || t.dateUnknown[lang]}`, "alert-meta"));
    card.append(App.el("h3", alert.title));
    for (const product of alert.products) {
      const block = App.el("div", "", "alert-product");
      block.append(App.el("p", `${t.product[lang]}: ${product.name}${product.active_ingredient ? ` (${product.active_ingredient})` : ""}`, "strong"));
      if (product.stated_manufacturer) {
        block.append(App.el("p", `${t.manufacturer[lang]}: ${product.stated_manufacturer}`));
      }
      if (product.identified_in.length) {
        block.append(App.el("p", `${t.countries[lang]}: ${product.identified_in.join(", ")}`));
      }
      for (const b of product.matched_batches || []) {
        const parts = [`${t.batch[lang]} ${b.batch}`];
        if (b.expiry) {
          parts.push(`${t.expiry[lang]} ${b.expiry}`);
        }
        if (b.mfg) {
          parts.push(`${t.mfg[lang]} ${b.mfg}`);
        }
        if (b.note) {
          parts.push(`${t.note[lang]}: ${b.note}`);
        }
        block.append(App.el("p", parts.join(" · "), "batch-hit"));
      }
      if (!product.matched_batches) {
        block.append(App.el("p", `${product.listed_batches} ${t.listed[lang]}`, "muted"));
      }
      if (product.notes.length) {
        block.append(App.el("p", `${t.notes[lang]}: ${product.notes.join(" · ")}`, "muted"));
      }
      card.append(block);
    }
    const links = App.el("p", "", "alert-links");
    if (alert.page_url) {
      // Some old alerts have no page of their own and point to WHO's list of alerts.
      const isList = /full-list-of-who-medical-product-alerts/.test(alert.page_url);
      links.append(App.link(alert.page_url, isList ? t.list[lang] : t.page[lang]));
    }
    if (alert.pdf_url) {
      if (alert.page_url) {
        links.append(" · ");
      }
      links.append(App.link(alert.pdf_url, t.pdf[lang]));
    }
    card.append(links);
    return card;
  }

  /**
   * Make the page object and connect the page.
   *
   * :param doc: The page's document.
   * :return: The page object.
   */
  static start(doc) {
    App.document = doc;
    App.page = new App(doc);
    App.page.bind();
    const preferred = typeof navigator !== "undefined" && /^fr\b/i.test(navigator.language || "") ? "fr" : "en";
    if (preferred === "fr") {
      App.page.setLanguage("fr");
    }
    return App.page;
  }
}

App.start(document);
