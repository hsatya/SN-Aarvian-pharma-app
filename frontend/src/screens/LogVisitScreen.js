import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import axios from 'axios';
import { API_BASE_URL } from '../api';
import { AuthContext } from '../context/AuthContext';

export default function LogVisitScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchDoctors();
      fetchProducts();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/doctors`);
      setDoctors(response.data);
    } catch (error) {
      console.log('Error fetching doctors:', error.message);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/products`);
      setProducts(response.data);
    } catch (error) {
      console.log('Error fetching products:', error.message);
    }
  };

  const toggleProduct = (id) => {
    if (selectedProductIds.includes(id)) {
      setSelectedProductIds(selectedProductIds.filter(pid => pid !== id));
    } else {
      setSelectedProductIds([...selectedProductIds, id]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedDoctorId) {
      Alert.alert("Validation", "Please select a doctor.");
      return;
    }
    if (!user || !user.id) {
       Alert.alert("Error", "You must be logged in.");
       return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/visits`, {
        mr_id: user.id,
        doctor_id: selectedDoctorId,
        notes: notes,
        follow_up_date: followUpDate || null,
        follow_up_notes: followUpNotes || null,
        products_discussed: selectedProductIds
      });
      
      Alert.alert("Success!", "Visit Logged.");
      
      setNotes('');
      setFollowUpDate('');
      setFollowUpNotes('');
      setSelectedDoctorId(null);
      setSelectedProductIds([]);
      navigation.navigate('Dashboard');
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Log a Visit</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          
          <Text style={styles.label}>Select Doctor *</Text>
          <View style={styles.grid}>
            {doctors.map(doc => (
              <TouchableOpacity 
                key={doc.id} 
                style={[styles.pill, selectedDoctorId === doc.id && styles.pillSelected]}
                onPress={() => setSelectedDoctorId(doc.id)}
              >
                <Text style={[styles.pillText, selectedDoctorId === doc.id && styles.pillTextSelected]}>
                  Dr. {doc.first_name} {doc.last_name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {doctors.length === 0 && <Text style={{color: '#64748b', fontSize: 13}}>No doctors available. Add one first.</Text>}

          <Text style={styles.label}>Products Discussed</Text>
          <View style={styles.grid}>
            {products.map(prod => (
              <TouchableOpacity 
                key={prod.id} 
                style={[styles.pill, selectedProductIds.includes(prod.id) && styles.pillSelected]}
                onPress={() => toggleProduct(prod.id)}
              >
                <Text style={[styles.pillText, selectedProductIds.includes(prod.id) && styles.pillTextSelected]}>
                  {prod.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Visit Notes</Text>
          <TextInput 
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]} 
            placeholder="Discussed new cardiology drug..." 
            value={notes} 
            onChangeText={setNotes} 
            multiline={true} 
          />

          <Text style={styles.label}>Follow-up Date (YYYY-MM-DD)</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g. 2026-05-20" 
            value={followUpDate} 
            onChangeText={setFollowUpDate} 
          />

          <Text style={styles.label}>Follow-up Notes</Text>
          <TextInput 
            style={[styles.input, { height: 60, textAlignVertical: 'top' }]} 
            placeholder="Bring more samples..." 
            value={followUpNotes} 
            onChangeText={setFollowUpNotes} 
            multiline={true} 
          />

          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Submit Visit Log'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: {
    backgroundColor: '#0ea5e9',
    paddingTop: 60, paddingBottom: 30, paddingHorizontal: 25,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#ffffff', fontSize: 30, fontWeight: '800' },
  content: { flex: 1, padding: 20, marginTop: -20 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, elevation: 6 },
  label: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 8, marginTop: 15 },
  input: {
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1',
    borderRadius: 12, padding: 14, fontSize: 16, color: '#334155'
  },
  button: { backgroundColor: '#0ea5e9', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  pill: {
    backgroundColor: '#f1f5f9', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: '#cbd5e1'
  },
  pillSelected: { backgroundColor: '#0ea5e9', borderColor: '#0ea5e9' },
  pillText: { color: '#475569', fontWeight: '600' },
  pillTextSelected: { color: '#ffffff' }
});
