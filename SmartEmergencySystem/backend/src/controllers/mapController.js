const db = require('../../config/db');
const { dijkstra } = require('../../algorithms/emergencyAlgorithms');

exports.getRoadNetwork = async (req, res) => {
    try {
        const [nodes] = await db.query('SELECT * FROM road_nodes');
        const [edges] = await db.query('SELECT * FROM road_edges');
        res.json({ nodes, edges });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch road network: ' + error.message });
    }
};

exports.calculateRoute = async (req, res) => {
    try {
        const { startNode, endNode } = req.body;
        const [nodes] = await db.query('SELECT * FROM road_nodes');
        const [edges] = await db.query('SELECT * FROM road_edges');

        let graph = {};
        nodes.forEach(n => graph[n.id] = []);
        edges.forEach(e => {
            graph[e.start_node_id].push({ node: e.end_node_id, weight: e.estimated_time_minutes, status: e.status });
            if (e.is_bidirectional) {
                graph[e.end_node_id].push({ node: e.start_node_id, weight: e.estimated_time_minutes, status: e.status });
            }
        });

        const shortestPathIds = dijkstra(graph, String(startNode), String(endNode));
        const pathNodes = nodes.filter(n => shortestPathIds.includes(String(n.id)));

        res.json({ path: pathNodes });
    } catch (error) {
        res.status(500).json({ error: 'Routing calculation failed: ' + error.message });
    }
};