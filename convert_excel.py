import pandas as pd
import json

# Read the Excel file
df = pd.read_excel('/workspace/user_input_files/全国普通高等学校名单_前100行.xlsx')

# Generate TypeScript mock data
typescript_data = []
for idx, row in df.iterrows():
    record = {
        'id': f"up_{idx + 1}",
        'schoolCode': str(row['学校标识码']),
        'schoolName': row['学校名称'],
        'authority': row['主管部门'],
        'location': row['所在地'],
        'province': row['省份'],
        'city': row['所在地'],
        'educationLevel': row['办学层次'],
        'schoolType': row['学校属性'],
        'category': '',
        'isAssigned': False,
        'assignedTo': '',
        'assignedTime': ''
    }
    typescript_data.append(record)

# Generate the TypeScript code
output_lines = ['export const universityPools: UniversityPool[] = [']
for record in typescript_data:
    line = f"  {{ id: '{record['id']}', schoolCode: '{record['schoolCode']}', schoolName: '{record['schoolName']}', authority: '{record['authority']}', location: '{record['location']}', province: '{record['province']}', city: '{record['city']}', educationLevel: '{record['educationLevel']}', schoolType: '{record['schoolType']}', category: '{record['category']}', isAssigned: {str(record['isAssigned']).lower()}, assignedTo: '{record['assignedTo']}', assignedTime: '{record['assignedTime']}' }},"
    output_lines.append(line)
output_lines.append('];')

# Save to file
with open('/workspace/crm-system/university_pools_data.ts', 'w', encoding='utf-8') as f:
    f.write('\n'.join(output_lines))

print(f"Generated {len(typescript_data)} records")
print("Output saved to university_pools_data.ts")
