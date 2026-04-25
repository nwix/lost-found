import mysql.connector
from mysql.connector import Error
import json
import datetime
import uuid

class DatabaseManager:
    def __init__(self, host="localhost", user="root", password="", database="lost_found"):
        self.config = {
            "host": host,
            "user": user,
            "password": password,
            "database": database
        }
        self.use_mock = False
        self.mock_lost = []
        self.mock_found = []
        
        # Try connection to see if we should use Mock mode
        try:
            conn = mysql.connector.connect(**self.config)
            if conn.is_connected():
                print("Connected to MySQL database")
                conn.close()
            else:
                print("Failed to connect to MySQL, switching to Mock Mode")
                self.use_mock = True
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            print("Switching to Mock Mode (InMemory Database)")
            self.use_mock = True
            
            # Add some mock data for demo
            self._add_mock_data()

    def _add_mock_data(self):
        """Adds some initial data to mock DB for demonstration"""
        self.add_lost_object({
            "description": "iPhone 12 noir",
            "zone": "A",
            "heure": "2024-01-15 14:00:00",
            "image_path": "data/images/lost_iphone.jpg",
            "contact_name": "Alice",
            "contact_phone": "0601020304"
        })
        self.add_found_object({
            "description": "Smartphone noir trouvé",
            "zone": "A",
            "heure": "2024-01-15 14:30:00",
            "image_path": "data/images/found_iphone.jpg",
            "contact_name": "Bob",
            "contact_phone": "0609080706"
        })

    def _get_connection(self):
        return mysql.connector.connect(**self.config)

    def add_lost_object(self, data):
        """
        Adds a lost object. 
        data: dict containing description, zone, etc.
        """
        report_id = int(uuid.uuid4().int >> 64) # Simple random ID
        
        if self.use_mock:
            record = {
                "id": len(self.mock_lost) + 1,
                "report_id": report_id,
                "metadata": data,
                "created_at": datetime.datetime.now(),
                "type": "lost" # Helper for internal logic
            }
            self.mock_lost.append(record)
            return record["id"]
        else:
            try:
                conn = self._get_connection()
                cursor = conn.cursor()
                sql = "INSERT INTO lost_objects (report_id, metadata, created_at, updated_at) VALUES (%s, %s, %s, %s)"
                val = (report_id, json.dumps(data), datetime.datetime.now(), datetime.datetime.now())
                cursor.execute(sql, val)
                conn.commit()
                last_id = cursor.lastrowid
                conn.close()
                return last_id
            except Error as e:
                print(f"Error adding lost object: {e}")
                return None

    def add_found_object(self, data):
        """
        Adds a found object.
        """
        report_id = int(uuid.uuid4().int >> 64)
        
        if self.use_mock:
            record = {
                "id": len(self.mock_found) + 1,
                "report_id": report_id,
                "metadata": data,
                "created_at": datetime.datetime.now(),
                "type": "found"
            }
            self.mock_found.append(record)
            return record["id"]
        else:
            try:
                conn = self._get_connection()
                cursor = conn.cursor()
                sql = "INSERT INTO found_objects (report_id, metadata, created_at, updated_at) VALUES (%s, %s, %s, %s)"
                val = (report_id, json.dumps(data), datetime.datetime.now(), datetime.datetime.now())
                cursor.execute(sql, val)
                conn.commit()
                last_id = cursor.lastrowid
                conn.close()
                return last_id
            except Error as e:
                print(f"Error adding found object: {e}")
                return None

    def get_all_lost(self):
        if self.use_mock:
            # Flatten metadata for easier consumption
            results = []
            for item in self.mock_lost:
                res = item["metadata"].copy()
                res["id"] = item["id"]
                res["type"] = "lost"
                res["created_at"] = item["created_at"]
                results.append(res)
            return results
        else:
            try:
                conn = self._get_connection()
                cursor = conn.cursor(dictionary=True)
                cursor.execute("SELECT * FROM lost_objects ORDER BY created_at DESC")
                rows = cursor.fetchall()
                conn.close()
                
                results = []
                for row in rows:
                    meta = json.loads(row["metadata"])
                    meta["id"] = row["id"]
                    meta["type"] = "lost"
                    meta["created_at"] = row["created_at"]
                    results.append(meta)
                return results
            except Error as e:
                print(f"Error getting lost objects: {e}")
                return []

    def get_all_found(self):
        if self.use_mock:
            results = []
            for item in self.mock_found:
                res = item["metadata"].copy()
                res["id"] = item["id"]
                res["type"] = "found"
                res["created_at"] = item["created_at"]
                results.append(res)
            return results
        else:
            try:
                conn = self._get_connection()
                cursor = conn.cursor(dictionary=True)
                cursor.execute("SELECT * FROM found_objects ORDER BY created_at DESC")
                rows = cursor.fetchall()
                conn.close()
                
                results = []
                for row in rows:
                    meta = json.loads(row["metadata"])
                    meta["id"] = row["id"]
                    meta["type"] = "found"
                    meta["created_at"] = row["created_at"]
                    results.append(meta)
                return results
            except Error as e:
                print(f"Error getting found objects: {e}")
                return []

    def get_stats(self):
        lost = self.get_all_lost()
        found = self.get_all_found()
        return {
            "total_lost": len(lost),
            "total_found": len(found)
        }
