# Local logo overrides

SVGs here are used in the Tech Lab when a tool isn’t available from the Simple Icons CDN.

**How to add a logo:**
1. Add the `.svg` file to this folder (e.g. `mytool.svg`).
2. In `script.js`, extend `LOCAL_LOGO_OVERRIDES`:
   ```js
   const LOCAL_LOGO_OVERRIDES = {
     Java: "java.svg",
     SQL: "sql.svg",
     Tableau: "tableau.svg",
     "My Tool": "mytool.svg",  // tool name → filename
   };
   ```
3. Add the tool name to `preferred` in `initTechLab()` if you want it shown by default.

**Naming:** Use lowercase, hyphenated filenames (e.g. `my-custom-tool.svg`).
