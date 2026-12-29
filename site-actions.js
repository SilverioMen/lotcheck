// Registers LotCheck's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Every action wraps a method of App.page, so the assistant and the page's own form use
// the same code. The verdict always comes from that code, never from the model.
import { App } from "./js/app.js";

/**
 * Describes LotCheck's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.checkLotAction());
    actions.register(SiteActions.searchAlertsAction());
    actions.register(SiteActions.getAlertAction());
    actions.register(SiteActions.showCheckAction());
  }

  /**
   * The product and batch arguments, shared by the check and the page write.
   *
   * :return: The schema properties.
   */
  static lotProperties() {
    return {
      product: {
        type: "string",
        minLength: 1,
        maxLength: 120,
        description: "Product name, brand or active ingredient, exactly as the visitor gave it.",
      },
      batch: {
        type: "string",
        maxLength: 40,
        description: "Batch (lot) number exactly as the visitor gave it, or \"\" to check the product only.",
      },
    };
  }

  /**
   * Describe the read of coverage, the page's form, the result shown and where to report.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_lotcheck_state",
      description: "Read what LotCheck covers per source and in total (alerts, batches, countries, date range, build date, data source), where to report, what LotCheck cannot do, the page's language, its form and the result it shows. Call it for questions about coverage, sources or reporting, and again in each turn that needs it.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return the page state.
   *
   * :return: A promise of the state.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Describe the batch check, the core read.
   *
   * :return: The action definition.
   */
  static checkLotAction() {
    return {
      name: "check_lot",
      description: "Compute LotCheck's verdict for a product and batch against official alerts (WHO, NAFDAC Nigeria): verdict.code is match, product_named or no_alert, with labels and explanations in English and French, the alerts with source, kind, alert_no, date, page_url and pdf_url (no PDF for NAFDAC), matched batches with notes, and what to do. Changes nothing. Call it for every question about a product or batch. Report its verdict as it is.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["product"],
        properties: SiteActions.lotProperties(),
      },
      execute: SiteActions.checkLot,
    };
  }

  /**
   * Run the check through the page's own code.
   *
   * :param args: product and batch.
   * :return: A promise of the result, or {ok: false, reason}.
   */
  static checkLot(args) {
    return App.page.checkLot(args.product, args.batch || "");
  }

  /**
   * Describe the search of alerts.
   *
   * :return: The action definition.
   */
  static searchAlertsAction() {
    return {
      name: "search_alerts",
      description: "List up to 10 alerts (WHO and NAFDAC Nigeria), newest first, that name a product, active ingredient or title word, or a country where products were identified. Returns citations and summaries, not a verdict. Changes nothing. Use it for questions such as which alerts concern a country or an ingredient.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Product, ingredient or words to look for, or \"\"." },
          country: { type: "string", maxLength: 60, description: "Country in English, such as Nigeria, or \"\"." },
        },
      },
      execute: SiteActions.searchAlerts,
    };
  }

  /**
   * Search through the page's own code.
   *
   * :param args: query and country.
   * :return: A promise of the alerts found.
   */
  static searchAlerts(args) {
    return App.page.searchAlerts(args.query || "", args.country || "");
  }

  /**
   * Describe the read of one alert in full.
   *
   * :return: The action definition.
   */
  static getAlertAction() {
    return {
      name: "get_alert",
      description: "Read one alert in full by its number, such as N°2/2025 or Public Alert No. 050/2026 (several sources may share a number): summary, every product, manufacturer, countries and listed batch with expiry and notes, with source, kind, page_url and pdf_url. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["alert_no"],
        properties: {
          alert_no: { type: "string", minLength: 1, maxLength: 40, description: "Alert number from a result or from the visitor, such as N°2/2025." },
        },
      },
      execute: SiteActions.getAlert,
    };
  }

  /**
   * Read one alert through the page's own code.
   *
   * :param args: alert_no.
   * :return: A promise of the alert.
   */
  static getAlert(args) {
    return App.page.getAlert(args.alert_no);
  }

  /**
   * Describe the write that shows a check in the page's form and result panel.
   *
   * :return: The action definition.
   */
  static showCheckAction() {
    return {
      name: "show_check_on_page",
      description: "Call it only when the visitor asks to see the check on the page. Fills the page's form with the product and batch and shows the verdict in the result panel. Returns the same result as website_check_lot, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["product"],
        properties: SiteActions.lotProperties(),
      },
      execute: SiteActions.showCheck,
    };
  }

  /**
   * Show the check through the page's own operation.
   *
   * :param args: product and batch.
   * :return: A promise of the result, or {ok: false, reason}.
   */
  static showCheck(args) {
    return App.page.showCheck(args.product, args.batch || "");
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
