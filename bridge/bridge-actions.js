// The reads LotCheck shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls LotCheck, the bridge loads it in a hidden frame on LotCheck's origin, which has no
// page. It uses the same rules module and data file as the page, so a partner gets the
// same verdict as a visitor on LotCheck's own page. It shares no write.
import { LotCheck } from "../js/lotcheck-core.js";
import { AlertData } from "../js/alert-data.js";
import { PAGE_FACTS } from "../js/i18n.js";

/**
 * Shares LotCheck's reads with every site. They return only public official alert data (WHO, NAFDAC Nigeria), the
 * same facts the public page shows, so callerOrigins is "*". None of them reads or keeps
 * anything about the visitor.
 */
class BridgeActions {
  /**
   * Every site on the web: the data is public and the actions only read it.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.checkLotAction());
    actions.register(BridgeActions.searchAlertsAction());
    actions.register(BridgeActions.getAlertAction());
  }

  /**
   * Fields every shared read has.
   *
   * :return: effect, availability and callerOrigins.
   */
  static shared() {
    return {
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
    };
  }

  /**
   * Describe the shared read of coverage and where to report.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_lotcheck_state",
      description: "Read what LotCheck covers per source and in total (alerts, batches, countries, date range, build date, data source), where to report, what LotCheck cannot do, and LotCheck's page and network URLs. Changes nothing.",
      ...BridgeActions.shared(),
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readState,
    };
  }

  /**
   * Return the coverage and the page's facts.
   *
   * :return: A promise of the state a partner may read.
   */
  static async readState() {
    const data = await AlertData.load();
    const page = new URL("../", import.meta.url).href;
    return {
      coverage: LotCheck.coverage(data),
      page_facts: PAGE_FACTS,
      lotcheck_page: page,
      network_url: `${page}lotcheck`,
    };
  }

  /**
   * Describe the shared batch check.
   *
   * :return: The action definition.
   */
  static checkLotAction() {
    return {
      name: "check_lot",
      description: "Compute LotCheck's verdict for a product and batch against official alerts (WHO, NAFDAC Nigeria): verdict.code is match, product_named or no_alert, with labels and explanations in English and French, the alerts with source, kind, alert_no, date, page_url and pdf_url (no PDF for NAFDAC), matched batches with notes, and what to do. Changes nothing. Call it for every question about a product or batch. Report its verdict as it is.",
      ...BridgeActions.shared(),
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["product"],
        properties: {
          product: { type: "string", minLength: 1, maxLength: 120, description: "Product name, brand or active ingredient, exactly as given in the request." },
          batch: { type: "string", maxLength: 40, description: "Batch (lot) number exactly as given in the request, or \"\" to check the product only." },
        },
      },
      execute: BridgeActions.checkLot,
    };
  }

  /**
   * Run the check with LotCheck's own rules.
   *
   * :param args: product and batch.
   * :return: A promise of the result, with LotCheck's page link added.
   */
  static async checkLot(args) {
    const result = LotCheck.check(await AlertData.load(), args.product, args.batch || "");
    if (result.ok) {
      result.lotcheck_page = new URL("../", import.meta.url).href;
    }
    return result;
  }

  /**
   * Describe the shared alert search.
   *
   * :return: The action definition.
   */
  static searchAlertsAction() {
    return {
      name: "search_alerts",
      description: "List up to 10 alerts (WHO and NAFDAC Nigeria), newest first, that name a product, active ingredient or title word, or a country where products were identified. Returns citations and summaries, not a verdict. Changes nothing.",
      ...BridgeActions.shared(),
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Product, ingredient or words to look for, or \"\"." },
          country: { type: "string", maxLength: 60, description: "Country in English, such as Nigeria, or \"\"." },
        },
      },
      execute: BridgeActions.searchAlerts,
    };
  }

  /**
   * Search with LotCheck's own rules.
   *
   * :param args: query and country.
   * :return: A promise of the alerts found.
   */
  static async searchAlerts(args) {
    return LotCheck.search(await AlertData.load(), args.query || "", args.country || "");
  }

  /**
   * Describe the shared read of one alert.
   *
   * :return: The action definition.
   */
  static getAlertAction() {
    return {
      name: "get_alert",
      description: "Read one alert in full by its number, such as N°2/2025 or Public Alert No. 050/2026 (several sources may share a number): summary, every product, manufacturer, countries and listed batch with expiry and notes, with source, kind, page_url and pdf_url. Changes nothing.",
      ...BridgeActions.shared(),
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["alert_no"],
        properties: {
          alert_no: { type: "string", minLength: 1, maxLength: 40, description: "Alert number, such as N°2/2025." },
        },
      },
      execute: BridgeActions.getAlert,
    };
  }

  /**
   * Read one alert from LotCheck's data.
   *
   * :param args: alert_no.
   * :return: A promise of the alert.
   */
  static async getAlert(args) {
    return LotCheck.getAlert(await AlertData.load(), args.alert_no);
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
