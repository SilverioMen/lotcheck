// Loads LotCheck's data file once: the WHO alerts and the coverage summary.
// The page, the shared bridge and the tests all read it through this module.

/**
 * Loads data/alerts.json, built by scripts/build-data.mjs.
 */
export class AlertData {
  /** The data file, next to this folder. */
  static URL = new URL("../data/alerts.json", import.meta.url);

  /** The loaded data, shared by every caller in this window. */
  static loading = null;

  /**
   * Load the data file once.
   *
   * :return: A promise of the data, with source, coverage and alerts.
   * :raises Error: When the file cannot be read.
   */
  static load() {
    if (!AlertData.loading) {
      AlertData.loading = AlertData.read(AlertData.URL);
      // A failed load may be retried by the next caller.
      AlertData.loading.catch(() => {
        AlertData.loading = null;
      });
    }
    return AlertData.loading;
  }

  /**
   * Read and parse the data file.
   *
   * :param url: The file's address.
   * :return: A promise of the parsed data.
   */
  static async read(url) {
    if (url.protocol === "file:") {
      // Only the Node tests load the site from disk. Browsers never take this branch.
      const { readFile } = await import("node:fs/promises");
      return JSON.parse(await readFile(url, "utf8"));
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The alert data answered ${response.status}.`);
    }
    return response.json();
  }
}
