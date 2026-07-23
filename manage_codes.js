const API = 'http://localhost:3000/api/codes';

async function deleteCode(codeName) {
  try {
    const res = await fetch(`${API}?code_name=${encodeURIComponent(codeName)}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (data.success) {
      console.log(`✅ Deleted: ${codeName}`);
    } else {
      console.log(`❌ Failed to delete ${codeName}: ${data.error}`);
    }
  } catch(err) {
    console.error(`Error deleting ${codeName}:`, err.message);
  }
}

async function createCode(codeName, codeValue) {
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code_name: codeName,
        code_value: codeValue,
        created_by: 'admin'
      })
    });
    const data = await res.json();
    if (data.success) {
      console.log(`✅ Created: ${codeName}`);
    } else {
      console.log(`❌ Failed to create ${codeName}: ${data.error}`);
    }
  } catch(err) {
    console.error(`Error creating ${codeName}:`, err.message);
  }
}

async function manage() {
  console.log('🔄 Managing codes...\n');
  
  // Delete old codes
  console.log('Deleting old codes:');
  await deleteCode('test-2026');
  await deleteCode('tjarjiarl-jajJ-2026');
  await deleteCode('jedx-2026');
  
  console.log('\nCreating new codes:');
  await createCode('jessada-2026', '112233');
  await createCode('teerawat-2026', '112233');
  
  console.log('\n✅ Done!');
  process.exit(0);
}

manage();
