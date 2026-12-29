import {
  Text,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Tutor } from '../types';

type Props = {
  tutor: Tutor;
  onPress: () => void;
};

export default function SessionCard({
  tutor,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {tutor.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>
            {tutor.name}
          </Text>

          <Text style={styles.subject}>
            {tutor.subject}
          </Text>
        </View>

        <Text style={styles.rating}>
          ⭐ {tutor.rating}
        </Text>
      </View>

      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText}>
          {tutor.category}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.price}>
          ₱{Number(tutor.price).toFixed(2)}
          <Text style={styles.perSession}>
            {' '}/ session
          </Text>
        </Text>

        <View style={styles.detailsButton}>
          <Text style={styles.detailsText}>
            View Details
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F8F4FF',
    padding: 18,
    marginBottom: 15,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E6D9F7',
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E2D0FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#6F469E',
    fontSize: 22,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#5B3785',
  },
  subject: {
    fontSize: 14,
    color: '#8B7BA3',
    marginTop: 4,
  },
  rating: {
    fontSize: 14,
    color: '#5B3785',
    fontWeight: 'bold',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E9DCFA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 16,
  },
  categoryText: {
    color: '#70469F',
    fontSize: 13,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16A34A',
  },
  perSession: {
    fontSize: 13,
    fontWeight: 'normal',
    color: '#8B7BA3',
  },
  detailsButton: {
    backgroundColor: '#8156B5',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  detailsText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});