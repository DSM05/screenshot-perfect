"""Cloud integration tests. Set TEST_ADMIN_EMAIL / TEST_ADMIN_PASSWORD to an admin account.
Creates temporary test records, then removes only those records. Uses real signed-in sessions.
"""
import os
import secrets
import uuid
from datetime import date
import requests
base = os.environ['SUPABASE_URL']
key = os.environ['SUPABASE_SERVICE_ROLE_KEY']
publishable = os.environ['SUPABASE_PUBLISHABLE_KEY']
service = {'apikey': key, 'Prefer': 'return=representation'}
if not key.startswith('sb_'):
    service['Authorization'] = 'Bearer ' + key

def login(email, password):
    r = requests.post(base+'/auth/v1/token?grant_type=password',headers={'apikey':publishable},json={'email':email,'password':password})
    r.raise_for_status()
    return {'apikey':publishable,'Authorization':'Bearer '+r.json()['access_token'],'Prefer':'return=representation'}

def call(headers, fn, data):
    return requests.post(base+'/rest/v1/rpc/'+fn,headers=headers,json=data)

def rows(headers, table, query):
    r=requests.get(base+'/rest/v1/'+table,headers=headers,params=query);r.raise_for_status();return r.json()

admin=login(os.environ['TEST_ADMIN_EMAIL'],os.environ['TEST_ADMIN_PASSWORD'])
email='library-test-'+uuid.uuid4().hex[:10]+'@gmail.com';password=secrets.token_urlsafe(24)
r=requests.post(base+'/auth/v1/admin/users',headers=service,json={'email':email,'password':password,'email_confirm':True,'user_metadata':{'nombre':'Prueba temporal'}});r.raise_for_status();user_id=r.json()['id'];books=[]
try:
    student=login(email,password)
    for i in range(5):
        r=requests.post(base+'/rest/v1/libros',headers=admin,json={'titulo':'Prueba temporal '+str(i),'autor':'Prueba','area_conocimiento':'Pruebas','copias_totales':0 if i==4 else 2,'copias_disponibles':0 if i==4 else 2});r.raise_for_status();books.append(r.json()[0]['libro_id'])
    def fail(fn,data,text):
        r=call(student,fn,data);assert not r.ok and text in r.text, (fn,r.status_code)
    fail('solicitar_libro',{'libro':books[4]},'No hay ejemplares')
    r=call(student,'solicitar_libro',{'libro':books[0]});r.raise_for_status();loan=r.json()
    fail('solicitar_libro',{'libro':books[0]},'ya solicitado')
    for i in (1,2):call(student,'solicitar_libro',{'libro':books[i]}).raise_for_status()
    fail('solicitar_libro',{'libro':books[3]},'Máximo de 3')
    assert len(rows(student,'prestamos',{'usuario_id':'eq.'+user_id}))==3
    fail('aprobar_solicitud',{'prestamo':loan},'Acceso denegado')
    assert len(rows(student,'profiles',{'select':'usuario_id'}))==1
    r=requests.post(base+'/rest/v1/libros',headers=student,json={'titulo':'Forbidden','autor':'Prueba','area_conocimiento':'Prueba','copias_totales':1,'copias_disponibles':1});assert not r.ok
    r=requests.patch(base+'/rest/v1/user_roles?usuario_id=eq.'+user_id,headers=student,json={'rol':'administrador'});assert rows(student,'user_roles',{'usuario_id':'eq.'+user_id})[0]['rol']=='estudiante'
    call(admin,'aprobar_solicitud',{'prestamo':loan}).raise_for_status()
    p=rows(admin,'prestamos',{'prestamo_id':'eq.'+str(loan)})[0]
    assert (date.fromisoformat(p['fecha_limite'])-date.fromisoformat(p['fecha_prestamo'])).days==14
    assert rows(admin,'libros',{'libro_id':'eq.'+str(books[0])})[0]['copias_disponibles']==1
    call(admin,'devolver_libro',{'prestamo':loan}).raise_for_status()
    assert rows(admin,'libros',{'libro_id':'eq.'+str(books[0])})[0]['copias_disponibles']==2
    p=rows(admin,'prestamos',{'prestamo_id':'eq.'+str(loan)})[0];assert p['estado']=='devuelto' and p['fecha_devolucion']
    assert not call(admin,'devolver_libro',{'prestamo':loan}).ok
    pending=rows(admin,'prestamos',{'usuario_id':'eq.'+user_id,'estado':'eq.solicitado'})
    call(admin,'rechazar_solicitud',{'prestamo':pending[0]['prestamo_id']}).raise_for_status()
    assert rows(admin,'libros',{'libro_id':'eq.'+str(pending[0]['libro_id'])})[0]['copias_disponibles']==2
    call(admin,'aprobar_solicitud',{'prestamo':pending[1]['prestamo_id']}).raise_for_status()
    assert not call(admin,'gestionar_ejemplares',{'libro':pending[1]['libro_id'],'total':0}).ok
    print('PASS: availability, duplicate, 3-book limit, private profiles, no student book writes or role escalation, admin approval, 14-day deadline, decrement/increment, returned history, double return, rejection, minimum inventory.')
finally:
    requests.delete(base+'/rest/v1/prestamos?usuario_id=eq.'+user_id,headers=service).raise_for_status()
    if books:requests.delete(base+'/rest/v1/libros?libro_id=in.('+','.join(map(str,books))+')',headers=service).raise_for_status()
    requests.delete(base+'/auth/v1/admin/users/'+user_id,headers=service).raise_for_status()
