/**
 * Middleware to resolve company ID from headers.
 * Each company/hospital is treated as a separate tenant.
 */
module.exports = (req, res, next) => {
    const companyId = req.headers['x-company-id'];
    
    if (!companyId && req.path !== '/auth/register' && req.path !== '/') {
        // You might want to allow some routes without company ID
        // return res.status(403).json({ error: "Company context (x-company-id) is required" });
    }

    // Attach company context to request
    req.companyId = companyId || 'global';
    next();
};
