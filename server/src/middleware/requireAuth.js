import supabase from "../lib/supabase.js";

async function requireAuth(req, res, next) {
    const authHeader = req.header('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid Authorization header' });
    }

    const authToken = authHeader.slice(7).trim();

    if (!authToken || authToken.includes(" ")) {
        return res.status(401).json({ error: 'Invalid access token format'});
    }

    try {
        const {
            data: { user },
            error
        } = await supabase.auth.getUser(authToken);

        if (error || !user) {
            return res.status(401).json({ error: "Invalid or expired access token"});
        }

        req.user = user;

        next();
    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
};

export default requireAuth;