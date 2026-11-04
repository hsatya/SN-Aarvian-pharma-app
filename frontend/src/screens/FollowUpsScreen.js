import React, { useCallback, useContext, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { API_BASE_URL } from '../api';
import { AuthContext } from '../context/AuthContext';

export default function FollowUpsScreen() {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const load = useCallback(async () => {
    if (!user?.id) return;
    try { const { data } = await axios.get(`${API_BASE_URL}/api/follow-ups`, { params: { mr_id: user.id } }); setItems(data); }
    catch (e) { Alert.alert('Could not load reminders', e.response?.data?.error || e.message); }
  }, [user?.id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const complete = async (id) => { try { await axios.post(`${API_BASE_URL}/api/follow-ups/${id}/complete`); load(); } catch(e) { Alert.alert('Could not update reminder', e.response?.data?.error || e.message); } };
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Text style={s.title}>Follow-up reminders</Text><Text style={s.sub}>Due today and overdue follow-ups</Text>
    {!items.length ? <View style={s.card}><Text style={s.empty}>You’re all caught up.</Text></View> : items.map(item => {
      const overdue = item.follow_up_date < new Date().toISOString().slice(0, 10);
      return <View key={item.id} style={s.card}>
        <View style={s.row}><Text style={s.name}>Dr. {item.doctors?.first_name} {item.doctors?.last_name}</Text><Text style={[s.badge, overdue && s.late]}>{overdue ? 'OVERDUE' : 'DUE TODAY'}</Text></View>
        <Text style={s.detail}>{item.doctors?.specialization || 'Doctor'} · {item.follow_up_date}</Text>
        {!!item.follow_up_notes && <Text style={s.note}>{item.follow_up_notes}</Text>}
        {!!item.doctors?.phone && <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.doctors.phone}`)}><Text style={s.call}>Call doctor</Text></TouchableOpacity>}
        <TouchableOpacity style={s.doneButton} onPress={() => complete(item.id)}><Text style={s.doneText}>Mark follow-up complete</Text></TouchableOpacity>
      </View>;
    })}
  </ScrollView>;
}
const s = StyleSheet.create({ page:{flex:1,backgroundColor:'#f1f5f9'},content:{padding:22,paddingTop:56},title:{fontSize:28,fontWeight:'800',color:'#0f172a'},sub:{fontSize:15,color:'#64748b',marginTop:5,marginBottom:20},card:{backgroundColor:'#fff',padding:18,borderRadius:16,marginBottom:12},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},name:{fontSize:17,fontWeight:'700',color:'#1e293b'},badge:{color:'#b45309',backgroundColor:'#fef3c7',padding:6,borderRadius:8,fontSize:11,fontWeight:'800'},late:{color:'#b91c1c',backgroundColor:'#fee2e2'},detail:{color:'#64748b',marginTop:8},note:{color:'#334155',marginTop:12,lineHeight:21},call:{color:'#0284c7',fontWeight:'700',marginTop:12},doneButton:{backgroundColor:'#0284c7',padding:12,borderRadius:10,alignItems:'center',marginTop:14},doneText:{color:'#fff',fontWeight:'700'},empty:{color:'#64748b',textAlign:'center',padding:18} });
