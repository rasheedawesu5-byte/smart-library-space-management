import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/AdminPanel.css';

const AdminPanel = () => {
  const [spaces, setSpaces] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    floor_number: '',
    capacity: '',
    space_type: 'desk'
  });
  const [editingId, setEditingId] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchSpaces();
  }, []);

  const fetchSpaces = async () => {
    try {
      const response = await axios.get('/api/spaces', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSpaces(response.data.spaces);
    } catch (error) {
      console.error('Error fetching spaces:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await axios.put(`/api/spaces/${editingId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/spaces', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      fetchSpaces();
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        description: '',
        location: '',
        floor_number: '',
        capacity: '',
        space_type: 'desk'
      });
    } catch (error) {
      console.error('Error saving space:', error);
    }
  };

  const handleEdit = (space) => {
    setFormData(space);
    setEditingId(space.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this space?')) {
      try {
        await axios.delete(`/api/spaces/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchSpaces();
      } catch (error) {
        console.error('Error deleting space:', error);
      }
    }
  };

  return (
    <div className="admin-panel">
      <h1>Admin Panel</h1>
      
      <div className="admin-header">
        <button className="button" onClick={() => {
          setShowForm(!showForm);
          setEditingId(null);
          setFormData({
            name: '',
            description: '',
            location: '',
            floor_number: '',
            capacity: '',
            space_type: 'desk'
          });
        }}>
          {showForm ? 'Cancel' : 'Add New Space'}
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Space' : 'Create New Space'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Space Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Floor Number</label>
                <input
                  type="number"
                  name="floor_number"
                  value={formData.floor_number}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Space Type</label>
              <select name="space_type" value={formData.space_type} onChange={handleChange}>
                <option value="desk">Desk</option>
                <option value="room">Room</option>
                <option value="area">Area</option>
                <option value="study_pod">Study Pod</option>
              </select>
            </div>

            <button type="submit" className="button">{editingId ? 'Update Space' : 'Create Space'}</button>
          </form>
        </div>
      )}

      <div className="spaces-table">
        <h2>All Spaces</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>Floor</th>
              <th>Capacity</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {spaces.map(space => (
              <tr key={space.id}>
                <td>{space.name}</td>
                <td>{space.location}</td>
                <td>{space.floor_number}</td>
                <td>{space.capacity}</td>
                <td>{space.space_type}</td>
                <td>
                  <button className="button-small" onClick={() => handleEdit(space)}>Edit</button>
                  <button className="button-small button-danger" onClick={() => handleDelete(space.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPanel;