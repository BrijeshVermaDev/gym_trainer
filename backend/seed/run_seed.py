from core.database import get_db
from seed.seed import seed_plans

db = get_db()
seed_plans(db)
db.close()

print("✅ Seeded")
