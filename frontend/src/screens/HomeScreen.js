import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE_URL } from '../api';
import { AuthContext } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [todayPlan, setTodayPlan] = useState([]);
  const [statusLoading, setStatusLoading] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchDoctors();
      if (user && user.id) {
        fetchAttendanceStatus(user.id);
        fetchTodayPlan(user.id);
      }
    });
    return unsubscribe;
  }, [navigation, user]);

  const fetchAttendanceStatus = async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/attendance/today?mr_id=${id}`);
      setIsClockedIn(response.data && response.data.status === 'clocked_in');
    } catch (error) {
      console.log('Error fetching attendance:', error.message);
    }
  };

  const fetchTodayPlan = async (id) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await axios.get(`${API_BASE_URL}/api/tour-plans?mr_id=${id}&date=${today}`);
      setTodayPlan(response.data);
    } catch (error) {
      console.log('Error fetching today plan:', error.message);
    }
  };

  const toggleAttendance = async () => {
    if (!user || !user.id) return;
    setStatusLoading(true);
    try {
      if (isClockedIn) {
        await axios.post(`${API_BASE_URL}/api/attendance/clock-out`, { mr_id: user.id });
        setIsClockedIn(false);
        Alert.alert("Clocked Out", "Your work day has ended.");
      } else {
        await axios.post(`${API_BASE_URL}/api/attendance/clock-in`, { mr_id: user.id });
        setIsClockedIn(true);
        Alert.alert("Clocked In", "Your work day has started.");
      }
    } catch (error) {
      Alert.alert("Error", error.response?.data?.error || error.message);
    } finally {
      setStatusLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/doctors`);
      setDoctors(response.data);
    } catch (error) {
      console.log('Error fetching doctors:', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Modern Gradient Header */}
        <LinearGradient
          colors={['#0284c7', '#0ea5e9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerTopRow}>
            <View>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.headerTitle}>{user?.first_name || 'Medical Rep'}</Text>
            </View>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{user?.first_name?.charAt(0) || 'M'}</Text>
            </View>
          </View>
          
          {/* Glassmorphism Attendance Card */}
          <View style={styles.attendanceCard}>
            <View style={styles.attendanceInfo}>
              <View style={[styles.statusDot, { backgroundColor: isClockedIn ? '#10b981' : '#f43f5e' }]} />
              <View>
                <Text style={styles.attendanceTitle}>Current Status</Text>
                <Text style={styles.attendanceStatus}>
                  {isClockedIn ? 'Clocked In (Active)' : 'Clocked Out (Inactive)'}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={[styles.clockBtn, isClockedIn ? styles.clockOutBtn : styles.clockInBtn]}
              onPress={toggleAttendance}
              disabled={statusLoading}
              activeOpacity={0.8}
            >
              {statusLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Ionicons name={isClockedIn ? "stop-circle" : "play-circle"} size={18} color="#fff" style={{marginRight: 6}} />
                  <Text style={styles.clockBtnText}>{isClockedIn ? 'End Shift' : 'Start Shift'}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Today's Plan Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Itinerary</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Tour Plan')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            {todayPlan.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-clear-outline" size={48} color="#cbd5e1" />
                <Text style={styles.emptyText}>No visits scheduled for today.</Text>
                <Text style={styles.emptySubText}>Add a new visit to your tour plan to get started.</Text>
              </View>
            ) : (
              todayPlan.map((visit, index) => (
                <View key={visit.id} style={[styles.listItem, index === todayPlan.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={styles.iconContainer}>
                    <Ionicons name="medical" size={20} color="#0ea5e9" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listTitle}>Dr. {visit.doctors?.first_name} {visit.doctors?.last_name}</Text>
                    <Text style={styles.listSubtitle}>{visit.doctors?.specialization || 'General Practitioner'}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
                </View>
              ))
            )}
          </View>

          {/* Directory Section */}
          <View style={[styles.sectionHeader, { marginTop: 24 }]}>
            <Text style={styles.sectionTitle}>Key Contacts</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Add Doctor')}>
              <Text style={styles.seeAllText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            {loading ? (
              <ActivityIndicator size="large" color="#0ea5e9" style={{ marginVertical: 30 }} />
            ) : doctors.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={48} color="#cbd5e1" />
                <Text style={styles.emptyText}>Your directory is empty.</Text>
              </View>
            ) : (
              <View>
                {doctors.slice(0, 4).map((item, index) => (
                  <View key={item.id} style={[styles.listItem, index === (Math.min(doctors.length, 4) - 1) && { borderBottomWidth: 0 }]}>
                    <View style={[styles.iconContainer, { backgroundColor: '#f1f5f9' }]}>
                      <Text style={styles.avatarInitial}>{item.first_name?.charAt(0)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.listTitle}>Dr. {item.first_name} {item.last_name}</Text>
                      <Text style={styles.listSubtitle}>{item.specialization || 'General Practitioner'} • {item.city || 'Unknown'}</Text>
                    </View>
                    <TouchableOpacity style={styles.callBtn}>
                      <Ionicons name="call" size={16} color="#0ea5e9" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.refreshButton} 
              onPress={() => { 
                fetchDoctors(); 
                if (user && user.id) {
                  fetchAttendanceStatus(user.id);
                  fetchTodayPlan(user.id);
                }
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="sync" size={16} color="#0ea5e9" style={{ marginRight: 8 }} />
              <Text style={styles.refreshButtonText}>Sync Database</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', 
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    ...Platform.select({
      ios: {
        shadowColor: '#0284c7',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
      },
      android: {
        elevation: 15,
      },
    }),
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  attendanceCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  attendanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  attendanceTitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '500' },
  attendanceStatus: { color: '#ffffff', fontSize: 15, fontWeight: '700', marginTop: 2 },
  clockBtn: { 
    paddingVertical: 10, 
    paddingHorizontal: 16, 
    borderRadius: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
      },
      android: { elevation: 3 },
    })
  },
  clockInBtn: { backgroundColor: '#10b981' }, 
  clockOutBtn: { backgroundColor: '#f43f5e' }, 
  clockBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  content: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0ea5e9',
    marginBottom: 2,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#94a3b8',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    color: '#475569',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
  emptySubText: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0ea5e9',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  listSubtitle: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f9ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButton: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  refreshButtonText: {
    color: '#0ea5e9',
    fontSize: 15,
    fontWeight: '700',
  },
});
