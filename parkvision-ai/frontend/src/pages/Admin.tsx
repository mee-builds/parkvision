import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
export default function Admin() {
  const { data: users=[] } = useQuery({ queryKey:["adminUsers"], queryFn: async ()=>(await api.get("/admin/users")).data });
  const { data: ana } = useQuery({ queryKey:["adminAna"], queryFn: async ()=>(await api.get("/admin/analytics")).data });
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin</h1>
      {ana && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(ana).map(([k,v])=>(
            <div key={k} className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow">
              <div className="text-sm text-slate-500">{k}</div>
              <div className="text-2xl font-bold">{String(v)}</div>
            </div>
          ))}
        </div>
      )}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800 text-left">
            <tr><th className="px-4 py-2">ID</th><th>Name</th><th>Email</th><th>Admin</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {users.map((u:any)=>(
              <tr key={u.id} className="border-t dark:border-slate-800">
                <td className="px-4 py-2">{u.id}</td><td>{u.name}</td><td>{u.email}</td>
                <td>{u.is_admin?"✅":""}</td><td>{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
