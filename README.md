# Parity

Parity estimates used-phone prices by fitting the same sales data with the normal equation and gradient descent. The Lab compares the estimates, shows the fitted price range, and lets you see how age, storage, condition, and battery health affect the result.

## GitHub Pages

The prebuilt demo is in `docs/index.html`. In repository **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/docs**. The demo opens directly to the Lab and uses fitted models from the included sample and market sales data. It uses fixed currency rates.

The full application source is in `frontend/` and `backend/`. Custom CSV model fitting, price watches, saved reports, and private offer rooms use the FastAPI backend. The room, report, and watch endpoints also use MongoDB. GitHub Pages serves the browser-based Lab.
