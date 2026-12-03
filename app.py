import traceback
try:
    from backend.main import app
except Exception:
    from fastapi import FastAPI
    app = FastAPI()
    err = traceback.format_exc()

    @app.get("/{path:path}")
    def show_error(path: str):
        return {"import_error": err}