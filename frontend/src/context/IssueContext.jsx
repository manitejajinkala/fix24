import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { issueAPI, adminAPI } from '../services/api';

const IssueContext = createContext();

export const IssueProvider = ({ children }) => {
  const [issues, setIssues] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    department: '',
    search: ''
  });

  const fetchIssues = useCallback(async (customParams = {}) => {
    setLoading(true);
    try {
      const params = { ...filters, ...customParams };
      // Remove empty params
      Object.keys(params).forEach(key => !params[key] && delete params[key]);
      const res = await issueAPI.getAll(params);
      setIssues(res.data);
    } catch (err) {
      console.error('Error fetching issues:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchKPIs = useCallback(async () => {
    try {
      const res = await adminAPI.getKPIs();
      setKpis(res.data);
    } catch (err) {
      console.error('Error fetching KPIs:', err);
    }
  }, []);

  useEffect(() => {
    fetchIssues();
    fetchKPIs();
    // Refresh periodically every 30 seconds
    const timer = setInterval(() => {
      fetchIssues();
      fetchKPIs();
    }, 30000);
    return () => clearInterval(timer);
  }, [fetchIssues, fetchKPIs]);

  const upvote = async (issueId) => {
    try {
      const res = await issueAPI.upvote(issueId);
      setIssues(prev => prev.map(issue => {
        if (issue._id === issueId) {
          return {
            ...issue,
            upvoteCount: res.data.upvoteCount
          };
        }
        return issue;
      }));
      return res.data;
    } catch (err) {
      console.error('Upvote failed:', err);
    }
  };

  return (
    <IssueContext.Provider value={{
      issues,
      kpis,
      loading,
      filters,
      setFilters,
      fetchIssues,
      fetchKPIs,
      upvote
    }}>
      {children}
    </IssueContext.Provider>
  );
};

export const useIssues = () => useContext(IssueContext);
