"""Keep unrelated retired Chromium helpers from accumulating under PID 1.
Run one child as given, return its status unchanged. No polling, browser
instrumentation, throttling or changes to test inputs. Linux only.
"""
import ctypes,os,sys
if not sys.platform.startswith('linux'):
 os.execvp(sys.argv[1],sys.argv[1:])
lib=ctypes.CDLL(None,use_errno=True)
if lib.prctl(36,1,0,0,0): # PR_SET_CHILD_SUBREAPER
 raise OSError(ctypes.get_errno(),'prctl(PR_SET_CHILD_SUBREAPER)')
leader=os.fork()
if leader==0:
 os.execvp(sys.argv[1],sys.argv[1:])
while True:
 pid,status=os.wait()
 if pid==leader:
  rc=os.waitstatus_to_exitcode(status)
  break
while True:
 try:
  pid,_=os.waitpid(-1,os.WNOHANG)
  if not pid:break
 except ChildProcessError:break
sys.exit(rc if rc>=0 else 128-rc)
