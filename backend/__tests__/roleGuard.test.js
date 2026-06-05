const { roleGuard } = require('../middleware/auth');

const buildRes = () => {
    const res = {};
    res.statusCode = 200;
    res.body = null;
    res.status = (code) => {
        res.statusCode = code;
        return res;
    };
    res.json = (payload) => {
        res.body = payload;
        return res;
    };
    return res;
};

describe('roleGuard', () => {
    it('blocks unauthorized roles', () => {
        const req = { user: { role: 'Distributor' } };
        const res = buildRes();
        const next = jest.fn();

        roleGuard(['Manufacturer'])(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.statusCode).toBe(403);
        expect(res.body.error.message).toBe('Forbidden');
    });

    it('allows authorized roles', () => {
        const req = { user: { role: 'Manufacturer' } };
        const res = buildRes();
        const next = jest.fn();

        roleGuard(['Manufacturer'])(req, res, next);

        expect(next).toHaveBeenCalled();
    });
});
