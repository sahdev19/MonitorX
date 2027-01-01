export const uptime = (up, total) => (total ? Number(((up / total) * 100).toFixed(2)) : null);
