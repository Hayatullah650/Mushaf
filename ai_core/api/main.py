from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.approvals import router as approvals_router
from api.builder import router as builder_router
from api.chat import router as chat_router
from api.company_state import router as company_state_router
from api.data_ai import router as data_ai_router
from api.db import router as database_router
from api.departments import router as departments_router
from api.devops import router as devops_router
from api.engineering import router as engineering_router
from api.evaluation import router as evaluation_router
from api.knowledge import router as knowledge_router
from api.marketing import router as marketing_router
from api.memory import router as memory_router
from api.missions import router as missions_router
from api.operations import router as operations_router
from api.permissions import router as permissions_router
from api.product import router as product_router
from api.projects import router as projects_router
from api.quality import router as quality_router
from api.reliability import router as reliability_router
from api.research import router as research_router
from api.security import router as security_router
from api.settings import router as settings_router
from api.strategy import router as strategy_router
from api.system_health import router as system_health_router
from api.workforce import router as workforce_router
from api.observability import router as observability_router
from api.runtime import router as runtime_router
from api.department_runtime_router import router as department_runtime_router
from api.collaboration import router as collaboration_router

app = FastAPI(
    title="Mushaf API",
    description="API for the Mushaf Autonomous Company Operating System",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(missions_router)
app.include_router(projects_router)
app.include_router(workforce_router)
app.include_router(departments_router)
app.include_router(strategy_router)
app.include_router(knowledge_router)
app.include_router(research_router)
app.include_router(product_router)
app.include_router(engineering_router)
app.include_router(data_ai_router)
app.include_router(quality_router)
app.include_router(security_router)
app.include_router(devops_router)
app.include_router(marketing_router)
app.include_router(operations_router)
app.include_router(approvals_router)
app.include_router(permissions_router)
app.include_router(company_state_router)
app.include_router(memory_router)
app.include_router(reliability_router)
app.include_router(system_health_router)
app.include_router(observability_router)
app.include_router(evaluation_router)
app.include_router(database_router)
app.include_router(settings_router)
app.include_router(chat_router)
app.include_router(builder_router)
app.include_router(runtime_router)
app.include_router(department_runtime_router)
app.include_router(collaboration_router)
app.include_router(approvals_router)

@app.get("/")
def root():
    return {
        "name": "Mushaf",
        "status": "running",
    }
