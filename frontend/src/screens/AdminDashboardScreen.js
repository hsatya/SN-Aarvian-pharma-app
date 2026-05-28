import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert, useWindowDimensions } from 'react-native';
import axios from 'axios';
import { API_BASE_URL } from '../api';
import { AuthContext } from '../context/AuthContext';

export default function AdminDashboardScreen() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { logout, user } = useContext(AuthContext);
  const { width } = useWindowDimensions();
  const isWeb = width > 768;

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/dashboard`);
      setDashboardData(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch dashboard data');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const updateVisitStatus = async (id, status) => {
    try {
      await axios.post(`${API_BASE_URL}/api/admin/visits/${id}/status`, { status });
      Alert.alert('Success', `Visit ${status} successfully!`);
      fetchDashboard();
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSubtitle}>Welcome, {user?.first_name || 'Admin'}</Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Visits</Text>
            <Text style={styles.statValue}>{dashboardData?.total_visits || 0}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Active MRs</Text>
            <Text style={styles.statValue}>{dashboardData?.active_mrs || 0}</Text>
            <Text style={styles.statSub}>(Clocked In Today)</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={isWeb ? styles.contentWeb : {}}>
        <Text style={styles.sectionTitle}>Recent Daily Reports</Text>
        
        {(!dashboardData?.daily_reports || dashboardData.daily_reports.length === 0) ? (
          <Text style={styles.emptyText}>No reports to review.</Text>
        ) : (
          dashboardData.daily_reports.map((report) => (
            <View key={report.id} style={styles.reportCard}>
              <View style={styles.reportHeader}>
                <Text style={styles.reportDate}>{new Date(report.visit_date).toLocaleDateString()}</Text>
                <View style={[
                  styles.statusBadge, 
                  report.status === 'approved' ? styles.statusApproved : 
                  report.status === 'rejected' ? styles.statusRejected : styles.statusPending
                ]}>
                  <Text style={styles.statusText}>{report.status.toUpperCase()}</Text>
                </View>
              </View>
              
              <Text style={styles.reportText}>
                <Text style={{fontWeight: 'bold'}}>MR: </Text>
                {report.profiles?.first_name} {report.profiles?.last_name} ({report.profiles?.employee_id})
              </Text>
              <Text style={styles.reportText}>
                <Text style={{fontWeight: 'bold'}}>Doctor: </Text>
                Dr. {report.doctors?.first_name} {report.doctors?.last_name}
              </Text>
              <Text style={styles.reportNotes}>
                <Text style={{fontWeight: 'bold'}}>Notes: </Text>
                {report.notes || 'None'}
              </Text>
              
              {report.follow_up_date && (
                <Text style={styles.reportNotes}>
                  <Text style={{fontWeight: 'bold'}}>Follow-up: </Text>
                  {report.follow_up_date} - {report.follow_up_notes}
                </Text>
              )}

              {report.status === 'completed' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={[styles.actionBtn, styles.approveBtn]}
                    onPress={() => updateVisitStatus(report.id, 'approved')}
                  >
                    <Text style={styles.actionBtnText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionBtn, styles.rejectBtn]}
                    onPress={() => updateVisitStatus(report.id, 'rejected')}
                  >
                    <Text style={styles.actionBtnText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: {
    backgroundColor: '#0ea5e9',
    paddingTop: 60, paddingBottom: 25, paddingHorizontal: 20,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#ffffff', fontSize: 26, fontWeight: '800' },
  headerSubtitle: { color: '#e0f2fe', fontSize: 16, marginTop: 4 },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutText: { color: '#fff', fontWeight: 'bold' },
  statsContainer: { flexDirection: 'row', marginTop: 25, gap: 15 },
  statCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', padding: 15, borderRadius: 16 },
  statLabel: { color: '#e0f2fe', fontSize: 14, fontWeight: '600' },
  statValue: { color: '#ffffff', fontSize: 28, fontWeight: '800', marginTop: 5 },
  statSub: { color: '#bae6fd', fontSize: 11, marginTop: 2 },
  content: { flex: 1, padding: 20 },
  contentWeb: { alignSelf: 'center', width: '100%', maxWidth: 800 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1e293b', marginBottom: 15, marginTop: 5 },
  emptyText: { color: '#64748b', textAlign: 'center', marginTop: 40 },
  reportCard: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 15, elevation: 3 },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  reportDate: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusPending: { backgroundColor: '#fef3c7' },
  statusApproved: { backgroundColor: '#d1fae5' },
  statusRejected: { backgroundColor: '#fee2e2' },
  statusText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  reportText: { fontSize: 15, color: '#334155', marginBottom: 6 },
  reportNotes: { fontSize: 14, color: '#475569', marginTop: 8, backgroundColor: '#f8fafc', padding: 10, borderRadius: 8 },
  actionButtons: { flexDirection: 'row', gap: 10, marginTop: 15 },
  actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  approveBtn: { backgroundColor: '#10b981' },
  rejectBtn: { backgroundColor: '#ef4444' },
  actionBtnText: { color: '#fff', fontWeight: '700' }
});
