import React, { useState, useEffect } from 'react';

interface Record {
  id: string;
  [key: string]: any;
}

interface Column {
  key: string;
  label: string;
}

const Dashboard: React.FC = () => {
  const [records, setRecords] = useState<Record[]>([]);
  const [columns, setColumns] = useState<Column[]>([
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
  ]);
  const [newRecord, setNewRecord] = useState<Record>({});
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editedRecord, setEditedRecord] = useState<Record>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Placeholder API URL, replace with your actual API endpoint
  const API_URL = 'https://hubresources-openapi.crodican.workers.dev/api/resources';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setRecords(data); // Assuming the API returns an array of records
      if (data && data.length > 0) {
        const firstRecord = data[0];
        const newColumns: Column[] = Object.keys(firstRecord).map(key => ({
          key: key,
          label: key.charAt(0).toUpperCase() + key.slice(1), // Basic capitalization
        }));
        setColumns(newColumns);
      }

    } catch (e: any) {
      setError(e.message || 'An error occurred while fetching data.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    recordId?: string
  ) => {
    const { name, value } = event.target;
    if (recordId) {
      setEditedRecord((prev) => ({ ...prev, [name]: value }));
    } else {
      setNewRecord({ ...newRecord, [name]: value });
    }
  };

  const createRecord = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newRecord),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      await fetchData(); // Refresh data after creating
      setNewRecord({}); // Clear the new record form
    } catch (e: any) {
      setError(e.message || 'An error occurred while creating the record.');
    } finally {
      setLoading(false);
    }
  };

  const updateRecord = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedRecord),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await fetchData();
      setEditingRecordId(null);
      setEditedRecord({});
    } catch (e: any) {
      setError(e.message || 'An error occurred while updating the record.');
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      await fetchData(); // Refresh data after deleting
    } catch (e: any) {
      setError(e.message || 'An error occurred while deleting the record.');
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (record: Record) => {
    setEditingRecordId(record.id);
    setEditedRecord(record);
  };

  const cancelEditing = () => {
    setEditingRecordId(null);
    setEditedRecord({});
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">
        Cloudflare D1 Dashboard
      </h1>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline">{error}</span>
      </div>}

      {loading && <div className="text-gray-600">Loading data...</div>}

      {!loading && (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  {columns.map((column) => (
                    <th key={column.key} className="py-2 px-4 border-b text-left text-gray-600 font-medium">{column.label}</th>
                  ))}
                  <th className="py-2 px-4 border-b text-left text-gray-600 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-100">
                    {columns.map((column) => (
                      <td key={`${record.id}-${column.key}`} className="py-2 px-4 border-b">
                        {editingRecordId === record.id ? (
                          <input
                            type="text"
                            name={column.key}
                            value={editedRecord[column.key] || ''}
                            onChange={(e) => handleInputChange(e, record.id)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                          />
                        ) : (
                          record[column.key]
                        )}
                      </td>
                    ))}
                    <td className="py-2 px-4 border-b">
                      {editingRecordId === record.id ? (
                        <>
                          <button
                            onClick={() => updateRecord(record.id)}
                            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-2"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEditing(record)}
                            className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mr-2"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteRecord(record.id)}
                            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-xl font-bold mt-6 mb-2 text-gray-800">Create New Record</h2>
          <div className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
            {columns.map((column) => (
              <div className="mb-4" key={`new-record-${column.key}`}>
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor={column.key}>
                  {column.label}
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  id={column.key}
                  type="text"
                  name={column.key}
                  value={newRecord[column.key] || ''}
                  onChange={handleInputChange}
                />
              </div>
            ))}
            <button
              onClick={createRecord}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Create
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;