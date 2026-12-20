import logging

from sqlalchemy.orm import Session

from app.models import AdminAuditLog

logger = logging.getLogger("fencing.audit")


def record_admin_action(db: Session, actor: str, action: str, entity: str, entity_id="", details=None):
    db.add(AdminAuditLog(actor=actor, action=action, entity=entity, entity_id=str(entity_id), details=details or {}))
    logger.info("admin_action actor=%s action=%s entity=%s entity_id=%s", actor, action, entity, entity_id)