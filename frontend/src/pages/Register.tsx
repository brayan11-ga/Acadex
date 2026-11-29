import 'aos/dist/aos.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { PublicNavbar } from '../components/public-navigation/PublicNavbar';
import FormularioRegistro from '../components/register/Formularioregister';
import Footer from '../components/landing/Footer';
import '../styles/login.css';

export const Register = () => {
    return (

        <div className="formulario-registro">
            <PublicNavbar />
            <main className="login-main">
                <FormularioRegistro />
            </main>
            <Footer />
        </div>
    );
};

export default Register;
