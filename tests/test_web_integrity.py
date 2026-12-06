import os
import re
import unittest


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class TestWebIntegrity(unittest.TestCase):
    def test_required_assets_exist(self):
        for fn in ("index.html", "styles.css", "app.js", "README.md"):
            self.assertTrue(os.path.isfile(os.path.join(BASE_DIR, fn)), f"Missing {fn}")

    def test_dom_ids_referenced_in_js_exist_in_html(self):
        with open(os.path.join(BASE_DIR, "index.html"), encoding="utf-8") as f:
            html = f.read()
        with open(os.path.join(BASE_DIR, "app.js"), encoding="utf-8") as f:
            js = f.read()
        html_ids = set(re.findall(r'id="([^"]+)"', html))
        js_ids = set(re.findall(r'getElementById\("([^"]+)"\)', js))
        missing = js_ids - html_ids
        self.assertEqual(missing, set(), f"Missing DOM IDs in index.html: {missing}")

    def test_zero_external_cdn_or_secrets(self):
        for fn in ("index.html", "styles.css", "app.js"):
            with open(os.path.join(BASE_DIR, fn), encoding="utf-8") as f:
                txt = f.read()
            self.assertNotIn("http://", txt)
            self.assertNotIn("https://", txt)
            self.assertNotIn("TUSHARE_TOKEN", txt)
            self.assertNotIn("PUSHPLUS_TOKEN", txt)


if __name__ == "__main__":
    unittest.main()
