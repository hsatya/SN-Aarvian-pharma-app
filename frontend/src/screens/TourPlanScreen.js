import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import axios from 'axios';
import { API_BASE_URL } from '../api';
import { AuthContext } from '../context/AuthContext';

export default function TourPlanScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [loading, setLoading] = useState(false);
  const [plannedVisits, setPlannedVisits] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchDoctors();
      if (user && user.id) {
        fetchTourPlans(user.id);
      }
    });
    return unsubscribe;
  }, [navigation, user]);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/doctors`);
      setDoctors(response.data);
    } catch (error) {
      console.log('Error fetching doctors:', error.message);
    }
  };



  const fetchTourPlans = async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/tour-plans?mr_id=${id}`);
      setPlannedVisits(response.data);
    } catch (error) {
      console.log('Error fetching tour plans:', error.message);
    }
  };

  const handlePlanVisit = async () => {
    if (!selectedDoctorId) {
      Alert.alert("Validation", "Please select a doctor to plan a visit.");
      return;
    }
    if (!user || !user.id) {
      Alert.alert("Wait", "Initializing session...");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/tour-plans`, {
        mr_id: user.id,
        doctor_id: selectedDoctorId,
        date: selectedDate
      });
      
      Alert.alert("Success!", "Visit Added to Tour Plan.");
      setSelectedDoctorId(null);
      fetchTourPlans(user.id); // Refresh list
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tour Planning</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Schedule a Visit</Text>
          
          <Text style={styles.label}>Select Date (YYYY-MM-DD)</Text>
          {/* For MVP we use a simple text input for date instead of a datepicker component to avoid extra dependencies */}
          <View style={styles.dateSelector}>
             <TouchableOpacity style={[styles.dateBtn, selectedDate === new Date().toISOString().split('T')[0] && styles.dateBtnSelected]} 
                               onPress={() => setSelectedDate(new Date().toISOString().split('T')[0])}>
                <Text style={[styles.dateText, selectedDate === new Date().toISOString().split('T')[0] && styles.dateTextSelected]}>Today</Text>
             </TouchableOpacity>
             <TouchableOpacity style={[styles.dateBtn, selectedDate !== new Date().toISOString().split('T')[0] && styles.dateBtnSelected]} 
                               onPress={() => {
                                  const tmrw = new Date();
                                  tmrw.setDate(tmrw.getDate() + 1);
                                  setSelectedDate(tmrw.toISOString().split('T')[0]);
                               }}>
                <Text style={[styles.dateText, selectedDate !== new Date().toISOString().split('T')[0] && styles.dateTextSelected]}>Tomorrow</Text>
             </TouchableOpacity>
          </View>
          <Text style={{color: '#64748b', fontSize: 13, marginBottom: 15}}>Planning for: {selectedDate}</Text>

          <Text style={styles.label}>Select Doctor</Text>
          <View style={styles.doctorGrid}>
            {doctors.map(doc => (
              <TouchableOpacity 
                key={doc.id} 
                style={[styles.doctorPill, selectedDoctorId === doc.id && styles.doctorPillSelected]}
                onPress={() => setSelectedDoctorId(doc.id)}
              >
                <Text style={[styles.doctorPillText, selectedDoctorId === doc.id && styles.doctorPillTextSelected]}>
                  Dr. {doc.first_name} {doc.last_name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={handlePlanVisit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Scheduling...' : 'Add to Plan'}</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { marginTop: 20 }]}>
           <Text style={styles.cardTitle}>Upcoming Plans</Text>
           {plannedVisits.length === 0 ? (
             <Text style={styles.emptyText}>No visits planned yet.</Text>
           ) : (
             plannedVisits.map(visit => (
               <View key={visit.id} style={styles.listItem}>
                 <Text style={styles.listTitle}>Dr. {visit.doctors?.first_name} {visit.doctors?.last_name}</Text>
                 <Text style={styles.listSubtitle}>Date: {visit.date} | Status: {visit.status}</Text>
               </View>
             ))
           )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },
  header: {
    backgroundColor: '#0ea5e9',
    paddingTop: 60, paddingBottom: 30, paddingHorizontal: 25,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#ffffff', fontSize: 30, fontWeight: '800' },
  content: { padding: 20, marginTop: -20 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, elevation: 6 },
  cardTitle: { fontSize: 22, fontWeight: '800', color: '#0f172a', marginBottom: 15 },
  label: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 8 },
  button: { backgroundColor: '#0ea5e9', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  doctorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  doctorPill: {
    backgroundColor: '#f1f5f9', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: '#cbd5e1'
  },
  doctorPillSelected: { backgroundColor: '#0ea5e9', borderColor: '#0ea5e9' },
  doctorPillText: { color: '#475569', fontWeight: '600' },
  doctorPillTextSelected: { color: '#ffffff' },
  dateSelector: { flexDirection: 'row', gap: 10, marginBottom: 5 },
  dateBtn: { flex: 1, padding: 12, backgroundColor: '#f1f5f9', borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#cbd5e1' },
  dateBtnSelected: { backgroundColor: '#0ea5e9', borderColor: '#0ea5e9' },
  dateText: { fontWeight: '600', color: '#475569' },
  dateTextSelected: { color: '#ffffff' },
  emptyText: { color: '#64748b', fontSize: 16, textAlign: 'center', marginTop: 10 },
  listItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  listTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b' },
  listSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4, fontWeight: '500' },
});
