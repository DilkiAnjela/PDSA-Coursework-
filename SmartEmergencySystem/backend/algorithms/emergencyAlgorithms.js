class PriorityQueue {
    constructor() {
        this.values = [];
    }

    enqueue(val, priority) {
        this.values.push({ val, priority });
        this.sort();
    }

    dequeue() {
        return this.values.shift();
    }

    sort() {
       
        this.values.sort((a, b) => a.priority - b.priority);
    }

    isEmpty() {
        return this.values.length === 0;
    }
}



function dijkstra(graph, startNode, endNode, blockedEdges = []) {
    let distances = {};
    let pq = new PriorityQueue();
    let previous = {};
    let path = [];
    let smallest;

    for (let vertex in graph) {
        if (vertex === startNode) {
            distances[vertex] = 0;
            pq.enqueue(vertex, 0);
        } else {
            distances[vertex] = Infinity;
            pq.enqueue(vertex, Infinity);
        }
        previous[vertex] = null;
    }

    while (!pq.isEmpty()) {
        smallest = pq.dequeue().val;
        if (smallest === endNode) {
            while (previous[smallest]) {
                path.push(smallest);
                smallest = previous[smallest];
            }
            break;
        }

        if (smallest || distances[smallest] !== Infinity) {
            for (let neighbor of graph[smallest] || []) {
                // Skip blocked roads
                const isBlocked = blockedEdges.some(
                    edge => (edge.start === smallest && edge.end === neighbor.node) ||
                            (edge.start === neighbor.node && edge.end === smallest)
                );

                if (isBlocked || neighbor.status === 'BLOCKED') continue;

                let candidate = distances[smallest] + neighbor.weight;
                if (candidate < distances[neighbor.node]) {
                    distances[neighbor.node] = candidate;
                    previous[neighbor.node] = smallest;
                    pq.enqueue(neighbor.node, candidate);
                }
            }
        }
    }
    return path.length > 0 ? path.concat(startNode).reverse() : [];
}

module.exports = { PriorityQueue, dijkstra };