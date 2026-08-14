import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../layouts/DashboardLayout';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import api from '../../../services/api';

export const RoadNetwork = () => {
  const [roads, setRoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRoadNetwork();
  }, []);

  const fetchRoadNetwork = async () => {
    try {
      // Fetching real road network data from the backend API endpoints
      const response = await api.get('/network');
      setRoads(response.data);
    } catch (err) {
      console.error('Failed to load road network edges:', err);
      setError('Failed to load real road network data from the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="DISPATCHER">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Road Network Graph</h1>
        <Button>+ Add Road Segment</Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      <Card title="Network Edges">
        {loading ? (
          <div className="p-6 text-center text-gray-500 animate-pulse">
            Loading real network nodes and edges...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="pb-3">From</th>
                  <th className="pb-3">To</th>
                  <th className="pb-3">Weight</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {roads.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-gray-500">
                      No road segments found in the database graph.
                    </td>
                  </tr>
                ) : (
                  roads.map((r) => (
                    <tr key={r.id || `${r.from}-${r.to}`} className="hover:bg-gray-50">
                      <td className="py-3 font-semibold">{r.from || r.sourceNode}</td>
                      <td className="py-3 font-semibold">{r.to || r.targetNode}</td>
                      <td className="py-3">{r.weight || r.distance}km</td>
                      <td className="py-3">
                        <StatusBadge status={r.status || 'AVAILABLE'} />
                      </td>
                      <td className="py-3">
                        <Button size="sm" variant="outline">Manage</Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};