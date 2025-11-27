/**
 * Get user initials from a name string
 * Examples:
 * "Zubair Khan" -> "ZK"
 * "John" -> "J"
 * "Mary Jane Watson" -> "MJ"
 */
export function getUserInitials(name: string): string {
  if (!name || name.trim().length === 0) {
    return 'U';
  }

  const parts = name.trim().split(/\s+/);
  
  if (parts.length === 1) {
    // Single name - return first letter
    return parts[0][0].toUpperCase();
  }
  
  // Multiple names - return first letter of first and last name
  const firstInitial = parts[0][0].toUpperCase();
  const lastInitial = parts[parts.length - 1][0].toUpperCase();
  
  return `${firstInitial}${lastInitial}`;
}

