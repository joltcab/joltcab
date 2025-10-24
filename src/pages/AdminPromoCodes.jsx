// ... keep existing code (imports) ...
// Remove any toast imports

export default function AdminPromoCodes() {
  // ... keep existing code (state and queries) ...

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingPromo) {
        return await base44.entities.PromoCode.update(editingPromo.id, data);
      }
      return await base44.entities.PromoCode.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['promo-codes']);
      alert(editingPromo ? 'Promo code updated successfully!' : 'Promo code created successfully!');
      handleCloseDialog();
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PromoCode.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['promo-codes']);
      alert('Promo code deleted successfully!');
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  // ... keep existing code ...
}