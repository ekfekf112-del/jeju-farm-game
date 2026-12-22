"""관리자 계정 만들기 (가입 화면으로는 만들 수 없습니다).

사용법:  python make_admin.py 아이디
비밀번호는 실행 중에 직접 입력합니다 (화면에 표시되지 않음).
"""
import getpass
import os
import secrets
import sys

import server


def main():
    if len(sys.argv) != 2 or not server.USERNAME_RE.match(sys.argv[1]):
        print("사용법: python make_admin.py 아이디(영문·숫자 4~20자)")
        return 1
    username = sys.argv[1]
    pw = os.environ.get("ADMIN_PASSWORD") or getpass.getpass("관리자 비밀번호(8자 이상): ")
    if len(pw) < 8:
        print("비밀번호는 8자 이상이어야 해요")
        return 1
    with server.LOCK:
        users = server.load("users.json", [])
        if any(u["username"].lower() == username.lower() for u in users):
            print("이미 있는 아이디예요")
            return 1
        users.append({"id": "u_" + secrets.token_hex(6), "username": username,
                      "passwordHash": server.hash_password(pw), "role": "admin",
                      "createdAt": server.now_iso()})
        server.save("users.json", users)
    print("관리자 계정을 만들었어요:", username)
    return 0


if __name__ == "__main__":
    sys.exit(main())
