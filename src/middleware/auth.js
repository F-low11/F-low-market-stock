
const crypto = require("node:crypto");

const sessions = new Map();
const SESSION_DURATION = 8 * 60 * 60 * 1000;

// Create a secure password hash for new users
function createPasswordHash(password) {
    const salt = crypto.randomBytes(16).toString("hex");

    const hash = crypto
        .scryptSync(password, salt, 64)
        .toString("hex");

    return `${salt}:${hash}`;
}

// Verify a password against its stored hash
function verifyPassword(password, storedHash) {
    const [salt, originalHash] = storedHash.split(":");

    if (!salt || !originalHash) return false;

    const hash = crypto.scryptSync(password, salt, 64);

    const original = Buffer.from(originalHash, "hex");

    return (
        original.length === hash.length &&
        crypto.timingSafeEqual(hash, original)
    );
}

// Create a login session
function login(db, userId, password) {
    const user = db
        .prepare("SELECT id, name, password_hash, role FROM users WHERE id = ?")
        .get(userId);

    if (!user || !verifyPassword(password, user.password_hash)) {
        return null;
    }

    const token = crypto.randomBytes(32).toString("hex");

    sessions.set(token, {
        id: user.id,
        name: user.name,
        role: user.role,
        expiresAt: Date.now() + SESSION_DURATION
    });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            role: user.role
        }
    };
}

// Verify the session token
function authenticate(db) {
    return (req, res, next) => {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Authentication required"
            });
        }

        const token = authorization.slice(7);
        const session = sessions.get(token);

        if (!session || session.expiresAt < Date.now()) {
            sessions.delete(token);

            return res.status(401).json({
                error: "Invalid or expired session"
            });
        }

        req.user = {
            id: session.id,
            name: session.name,
            role: session.role
        };

        next();
    };
}

// Check the user's role
function requireRole(role) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: "Authentication required"
            });
        }

        if (req.user.role !== role) {
            return res.status(403).json({
                error: "Permission denied"
            });
        }

        next();
    };
}

module.exports = {
    createPasswordHash,
    verifyPassword,
    login,
    authenticate,
    requireRole
};
