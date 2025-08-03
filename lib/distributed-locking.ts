import crypto from 'crypto';

/**
 * SECURITY FUNCTION: Acquire distributed lock to prevent race conditions
 */
export async function acquireDistributedLock(
  lockKey: string, 
  lockId: string, 
  supabase: any, 
  timeoutMs: number = 30000
): Promise<boolean> {
  try {
    const expiresAt = new Date(Date.now() + timeoutMs);
    
    const { data, error } = await supabase
      .from('distributed_locks')
      .insert({
        lock_key: lockKey,
        lock_id: lockId,
        expires_at: expiresAt.toISOString(),
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) {
      // Lock already exists or conflict
      console.log('Lock acquisition failed - already exists:', lockKey);
      return false;
    }
    
    console.log('Distributed lock acquired:', lockKey, lockId);
    return true;
  } catch (error) {
    console.error('Error acquiring distributed lock:', error);
    return false;
  }
}

/**
 * SECURITY FUNCTION: Release distributed lock
 */
export async function releaseDistributedLock(
  lockKey: string, 
  lockId: string, 
  supabase: any
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('distributed_locks')
      .delete()
      .eq('lock_key', lockKey)
      .eq('lock_id', lockId);
    
    if (error) {
      console.error('Error releasing distributed lock:', error);
      return false;
    }
    
    console.log('Distributed lock released:', lockKey, lockId);
    return true;
  } catch (error) {
    console.error('Error releasing distributed lock:', error);
    return false;
  }
}

/**
 * SECURITY FUNCTION: Clean up expired locks
 */
export async function cleanupExpiredLocks(supabase: any): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('distributed_locks')
      .delete()
      .lt('expires_at', new Date().toISOString())
      .select('lock_key');
    
    if (error) {
      console.error('Error cleaning up expired locks:', error);
      return 0;
    }
    
    const cleanedCount = data?.length || 0;
    if (cleanedCount > 0) {
      console.log(`Cleaned up ${cleanedCount} expired locks`);
    }
    
    return cleanedCount;
  } catch (error) {
    console.error('Error cleaning up expired locks:', error);
    return 0;
  }
}

/**
 * SECURITY FUNCTION: Generate unique lock ID
 */
export function generateLockId(): string {
  return crypto.randomUUID();
}