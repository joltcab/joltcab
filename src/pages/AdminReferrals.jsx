// ... keep existing code (imports) ...
// Remove any toast imports

export default function AdminReferrals() {
  // ... keep existing code ...

  const updateMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      return await base44.entities.User.update(userId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      alert('User updated successfully!');
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  // ... keep existing code ...
}