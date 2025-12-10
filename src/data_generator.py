#!/usr/bin/env python3
import csv, os, random
from datetime import datetime, timedelta
from faker import Faker

# -------- CONFIG (override via env) --------
USERS          = int(os.getenv("USERS", "1000000"))  # total users
ACC_MIN        = int(os.getenv("ACC_MIN", "1"))
ACC_MAX        = int(os.getenv("ACC_MAX", "3"))
TX_MIN         = int(os.getenv("TX_MIN", "5"))
TX_MAX         = int(os.getenv("TX_MAX", "15"))
AUDIT_PER_USER = int(os.getenv("AUDIT_PER_USER", "5"))
OUTDIR         = os.getenv("OUTDIR", "./out_single")
SEED           = int(os.getenv("SEED", "42"))
PROGRESS_EVERY = int(os.getenv("PROGRESS_EVERY", "10000"))
# -------------------------------------------

fake = Faker("en_US")
Faker.seed(SEED)
random.seed(SEED)

os.makedirs(OUTDIR, exist_ok=True)

def open_writer(path, header):
    f = open(path, "w", newline="", buffering=1024*1024)
    w = csv.writer(f)
    w.writerow(header)
    return f, w

PAYMENT_METHODS = ("Credit Card","Debit Card","Bank Transfer","PayPal","Cash")
TX_TYPES        = ("Debit","Credit","Transfer","Refund")
TX_STATUS       = ("Pending","Completed","Failed","Cancelled")
APPROVALS       = ("Approved","Declined","Pending")
CURRENCIES      = ("USD","EUR","GBP","CAD","INR","AUD")
ACC_TYPES       = ("Savings","Checking","Business","Credit")
USER_STATUS     = ("Active","Inactive","Suspended","Closed")

def main():
    users_path        = os.path.join(OUTDIR, "users.csv")
    accounts_path     = os.path.join(OUTDIR, "accounts.csv")
    transactions_path = os.path.join(OUTDIR, "transactions.csv")
    audit_path        = os.path.join(OUTDIR, "audit_logs.csv")

    uf, uw = open_writer(users_path, [
        "User_ID","First_Name","Last_Name","Date_Of_Birth","Email","Phone_Number","Address",
        "SSN","Gender","Nationality","Registration_Date","Status",
        "Security_Question","Security_Answer","Email_Confirmed","Phone_Confirmed","Password"
    ])
    af, aw = open_writer(accounts_path, [
        "Account_ID","User_ID","Account_Type","Balance","Currency","Bank_Name","Account_Status",
        "Opening_Date","Last_Transaction_Date","Overdraft_Limit","Interest_Rate","IBAN","BIC",
        "Routing_Number","Swift_Code"
    ])
    tf, tw = open_writer(transactions_path, [
        "Transaction_ID","User_ID","Account_ID","Transaction_Date","Amount","Transaction_Type",
        "Payment_Method","Merchant_ID","Transaction_Status","Transaction_Fee",
        "Transaction_Description","Currency","Reference_Number","Fraud_Check",
        "Approval_Status","Created_At"
    ])
    lf, lw = open_writer(audit_path, [
        "Audit_Log_ID","User_ID","Action_Timestamp","Action_Type","Action_Description",
        "Admin_ID","IP_Address","Location","Device"
    ])

    tx_id = 1000000
    acct_id = 1
    audit_id = 1
    now = datetime.utcnow()
    year_ago = now - timedelta(days=365)

    print(f"Generating: USERS={USERS}, ACC={ACC_MIN}-{ACC_MAX}, TX={TX_MIN}-{TX_MAX}, AUDIT_PER_USER={AUDIT_PER_USER}")
    for uid in range(1, USERS + 1):
        user_key = f"user-{uid}"

        # users
        first, last = fake.first_name(), fake.last_name()
        uw.writerow([
            user_key,
            first,
            last,
            fake.date_of_birth(minimum_age=18, maximum_age=85).isoformat(),
            fake.email(),
            fake.msisdn()[:12],
            fake.address().replace("\n"," "),
            fake.ssn(),
            random.choice(["Male","Female","Other"]),
            fake.country(),
            fake.date_time_between(start_date="-2y", end_date="now").isoformat(),
            random.choice(USER_STATUS),
            fake.sentence(),
            fake.word(),
            random.choice([True, False]),
            random.choice([True, False]),
            fake.password()
        ])

        # audit logs per user
        for _ in range(AUDIT_PER_USER):
            lw.writerow([
                f"audit-{audit_id}", user_key,
                fake.date_time_between(start_date="-2y", end_date="now").isoformat(),
                random.choice(["Login","Transaction","Account Update","Suspicious Activity"]),
                fake.sentence(),
                (f"admin-{random.randint(1,10000)}" if random.random() < 0.1 else None),
                fake.ipv4_public(), fake.city(),
                random.choice(["Mobile","Desktop"])
            ])
            audit_id += 1

        # accounts
        user_accounts = []
        for _ in range(random.randint(ACC_MIN, ACC_MAX)):
            acc_key = f"acct-{acct_id}"; acct_id += 1
            user_accounts.append(acc_key)
            opened = fake.date_time_between(start_date="-2y", end_date="now")
            last_tx = fake.date_time_between(start_date=opened, end_date="now")
            aw.writerow([
                acc_key, user_key, random.choice(ACC_TYPES),
                round(random.uniform(0, 100000), 2),
                random.choice(CURRENCIES), fake.company(),
                random.choice(["Active","Active","Active","Suspended"]),
                opened.isoformat(), last_tx.isoformat(),
                round(random.uniform(0, 5000), 2), round(random.uniform(0, 10), 2),
                fake.iban(), fake.swift(),
                str(random.randint(10**8, 10**9-1)), fake.swift()
            ])

        # transactions
        for acc_key in user_accounts:
            for _ in range(random.randint(TX_MIN, TX_MAX)):
                tstamp = fake.date_time_between(start_date=year_ago, end_date=now)
                amount = round(random.uniform(1, 2000), 2)
                tw.writerow([
                    tx_id, user_key, acc_key, tstamp.isoformat(), amount,
                    random.choice(TX_TYPES), random.choice(PAYMENT_METHODS),
                    f"m-{fake.uuid4()}",
                    random.choice(TX_STATUS),
                    round(random.uniform(0, 5), 2),
                    fake.sentence(nb_words=6),
                    random.choice(CURRENCIES),
                    str(fake.uuid4()),
                    random.choice([True, False]),
                    random.choice(APPROVALS),
                    tstamp.isoformat()
                ])
                tx_id += 1

        if uid % PROGRESS_EVERY == 0:
            print(f"… users generated: {uid:,}")

    uf.close(); af.close(); tf.close(); lf.close()
    print(f"Done. Files at: {OUTDIR}/users.csv, accounts.csv, transactions.csv, audit_logs.csv")

if __name__ == "__main__":
    main()
