#!/usr/bin/env python3
import termios
import select
import fcntl
import errno
import pty
import sys
import pwd
import os


def resolve_path():
    if len(sys.argv) < 2:
        shell = os.getenv("SHELL")
        if shell:
            return shell
        return pwd.getpwuid(os.getuid())[6]
    return sys.argv[1]


def resolve_argv(path):
    if len(sys.argv) < 3:
        return [path]
    return sys.argv[1:]


def pty_fork(path, argv, envp=None):
    if not envp:
        envp = os.environ.copy()
    envp["TERM"] = "xterm-256color"
    pid, fd = pty.fork()
    if pid == 0:
        os.execve(path, argv, envp)
    return fd, pid


path = resolve_path()
argv = resolve_argv(path)
fd, pid = pty_fork(path, argv)

fds = [fd, 0, 3]
proc = os.fdopen(fd, "wb", 32768)

while True:
    rfds, _, _ = select.select(fds, [], [])
    if fd in rfds:
        try:
            buf = os.read(fd, 32768)
            if len(buf) == 0:
                break
            sys.stdout.buffer.write(buf)
            sys.stdout.buffer.flush()
        except OSError as e:
            if e.errno in (errno.EINTR, errno.EAGAIN):
                continue
            if e.errno == errno.EIO:
                break
            sys.stderr.write(str(e))
            break
    if 0 in rfds:
        try:
            buf = os.read(0, 32768)
            if len(buf) == 0:
                break
            proc.write(buf)
            proc.flush()
        except OSError as e:
            if e.errno in (errno.EINTR, errno.EAGAIN):
                continue
            sys.stderr.write(str(e))
            break
    if 3 in rfds:
        try:
            winsize = os.read(3, 8)
            if len(winsize) == 0:
                fds = fds[:2]
            elif len(winsize) == 8:
                fcntl.ioctl(fd, termios.TIOCSWINSZ, winsize)
        except OSError as e:
            if e.errno in (errno.EINTR, errno.EAGAIN):
                continue
            sys.stderr.write(str(e))
            break
